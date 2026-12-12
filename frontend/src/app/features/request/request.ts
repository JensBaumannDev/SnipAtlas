import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon, LucideIconData } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { ApiError, ErrorText, formErrorText, toApiError } from '../../core/http/api-error';
import { ContactRequest, RequestKind } from '../../core/models/contact-request';
import {
  bugIcon,
  circleCheckIcon,
  filePlusIcon,
  lightbulbIcon,
  messageSquareIcon,
} from '../../core/ui/icons';
import { RequestApi } from '../../core/api/request-api';
import { Session } from '../../core/auth/session';
import { RequestReference } from '../../core/browser/request-reference';
import { describeEnvironment } from '../../core/browser/user-environment';
import { BugFields } from './bug-fields/bug-fields';
import { EntryFields } from './entry-fields/entry-fields';
import { ImprovementFields } from './improvement-fields/improvement-fields';
import {
  FieldError,
  LIMITS,
  createRequestForm,
  toContactRequest,
  visibleError,
} from './request-form';

type SendStatus = 'idle' | 'sending' | 'sent' | 'error';

interface KindOption {
  value: RequestKind;
  label: string;
  description: string;
  icon: LucideIconData;
}

const KINDS: KindOption[] = [
  {
    value: 'entry',
    label: 'request.kinds.entry',
    description: 'request.kinds.entryText',
    icon: filePlusIcon,
  },
  {
    value: 'improvement',
    label: 'request.kinds.improvement',
    description: 'request.kinds.improvementText',
    icon: lightbulbIcon,
  },
  {
    value: 'bug',
    label: 'request.kinds.bug',
    description: 'request.kinds.bugText',
    icon: bugIcon,
  },
];

@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    LucideDynamicIcon,
    EntryFields,
    ImprovementFields,
    BugFields,
  ],
  selector: 'app-request',
  styleUrl: './request.scss',
  templateUrl: './request.html',
})
export class Request {
  private readonly api = inject(RequestApi);
  private readonly session = inject(Session);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly requestReference = inject(RequestReference);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly userAgent = inject(DOCUMENT).defaultView?.navigator.userAgent ?? '';

  readonly reference = input<string>(undefined, { alias: 'bezug' });

  protected readonly circleCheckIcon = circleCheckIcon;
  protected readonly requestIcon = messageSquareIcon;
  protected readonly kinds = KINDS;
  protected readonly status = signal<SendStatus>('idle');
  protected readonly submitted = signal(false);
  protected readonly kind = signal<RequestKind | ''>('');
  protected readonly form = createRequestForm(inject(NonNullableFormBuilder));
  protected readonly loggedIn = computed(() => !!this.session.user());
  protected readonly sendError = signal<ErrorText | undefined>(undefined);
  private readonly formToken = signal('');

  constructor() {
    this.prepareForm();
    effect(() => this.toggleEmail(this.loggedIn()));
    this.form.controls.kind.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((kind) => this.selectKind(kind));
    afterNextRender(() => {
      this.applyReference();
      this.loadFormToken();
    });
    this.destroyRef.onDestroy(() => this.requestReference.forget());
  }

  private loadFormToken(): void {
    this.api
      .formToken()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (token) => this.formToken.set(token),
        error: () => this.formToken.set(''),
      });
  }

  private applyReference(): void {
    const fromLink = this.reference();
    if (fromLink) {
      this.requestReference.remember(fromLink);
      this.removeReferenceFromUrl();
    }
    const reference = this.requestReference.read();
    if (reference) {
      this.form.controls.bug.controls.location.setValue(reference.slice(0, LIMITS.location));
      this.form.controls.kind.setValue('bug');
    }
  }

  private removeReferenceFromUrl(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { bezug: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected error(name: 'kind' | 'email' | 'privacy'): FieldError | undefined {
    return visibleError(this.form.controls[name], this.submitted());
  }

  protected submit(): void {
    this.submitted.set(true);
    const request = toContactRequest(this.form);
    if (this.form.invalid || !request) {
      this.form.markAllAsTouched();
      this.focusFirstError();
      return;
    }
    this.send(request);
  }

  private send(request: ContactRequest): void {
    if (!this.formToken()) {
      this.loadFormToken();
      this.fail({ code: 'network_error' });
      return;
    }
    this.status.set('sending');
    this.api
      .send(request, this.form.controls.website.value, this.formToken())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.markSent(),
        error: (error: unknown) => this.fail(toApiError(error)),
      });
  }

  private markSent(): void {
    this.requestReference.forget();
    this.status.set('sent');
  }

  private fail(error: ApiError): void {
    this.sendError.set(error.code === 'throttled' ? formErrorText(error) : undefined);
    this.status.set('error');
  }

  private toggleEmail(loggedIn: boolean): void {
    const { email } = this.form.controls;
    if (loggedIn) {
      email.disable({ emitEvent: false });
    } else {
      email.enable({ emitEvent: false });
    }
  }

  protected startOver(): void {
    this.form.reset();
    this.prepareForm();
    this.loadFormToken();
    this.submitted.set(false);
    this.status.set('idle');
  }

  private prepareForm(): void {
    this.form.controls.bug.controls.environment.setValue(describeEnvironment(this.userAgent));
    this.selectKind(this.form.controls.kind.value);
  }

  private selectKind(kind: RequestKind | ''): void {
    const { entry, improvement, bug } = this.form.controls;
    for (const [name, group] of [
      ['entry', entry],
      ['improvement', improvement],
      ['bug', bug],
    ] as const) {
      if (name === kind) {
        group.enable({ emitEvent: false });
      } else {
        group.disable({ emitEvent: false });
      }
    }
    this.kind.set(kind);
  }

  private focusFirstError(): void {
    afterNextRender(
      () => {
        const target = this.form.controls.kind.invalid
          ? this.host.querySelector<HTMLElement>('input[name="kind"]')
          : this.host.querySelector<HTMLElement>('[aria-invalid="true"]');
        target?.focus();
      },
      { injector: this.injector },
    );
  }
}
