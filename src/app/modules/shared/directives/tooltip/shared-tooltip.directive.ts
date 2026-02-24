import {Component, Directive, HostListener, Input} from '@angular/core';

@Component({
  selector: '[shared-tooltip]',
  templateUrl: './shared-tooltip.directive.html'
})
export class SharedTooltipDirective {

  @Input() tooltipTitle: string = '';

  @HostListener('mouseenter')
  onMouseEnter(): void {
    // show tooltip
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    // hide tooltip
  }

  ngOnDestroy(): void {
    // hide tooltip
  }

  constructor() { }

}
