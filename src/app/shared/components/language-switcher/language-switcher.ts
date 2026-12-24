import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, NavigationStart, Router, RouterLink, UrlTree } from '@angular/router';
import { filter, map } from 'rxjs';

import { SUPPORTED_LOCALES, Language, localeInfo } from '../../../core/i18n/locales';
import { TranslationService } from '../../../core/services/translation.service';

/**
 * Minimalist navbar language switcher (inspired by Blue Fox Aquarismo):
 * compact trigger (globe + current code + chevron) opening a dropdown with all 11 languages.
 */
@Component({
  selector: 'app-language-switcher',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './language-switcher.html',
  styleUrl: './language-switcher.css',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(keydown.escape)': 'close(true)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class LanguageSwitcher {
  protected readonly translationService = inject(TranslationService);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  protected readonly locales = SUPPORTED_LOCALES;
  protected readonly currentLocale = computed(() =>
    localeInfo(this.translationService.currentLang()),
  );
  readonly open = signal(false);

  protected readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((e) => {
      if (e instanceof NavigationStart) this.close();
    });
  }

  toggle(): void {
    this.open.update((v) => !v);
  }

  close(focusTrigger = false): void {
    if (!this.open()) return;
    this.open.set(false);
    if (focusTrigger) this.trigger().nativeElement.focus();
  }

  hrefFor(code: Language): UrlTree {
    return this.router.parseUrl(this.translationService.localize(this.url(), code));
  }

  select(code: Language): void {
    this.translationService.remember(code);
    this.close();
  }

  protected onDocumentClick(event: Event): void {
    if (!this.host.nativeElement.contains(event.target as Node)) this.close();
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && !this.host.nativeElement.contains(next)) this.close();
  }
}
