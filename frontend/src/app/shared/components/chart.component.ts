import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  ViewChild,
  effect,
  inject,
} from '@angular/core';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  ChartConfiguration,
  ChartDataset,
  Filler,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  ScatterController,
  Tooltip,
} from 'chart.js';
import { ThemeService } from '../../core/services/theme.service';

// On n'enregistre que les éléments utilisés (bundle plus léger)
Chart.register(
  LineController,
  LineElement,
  PointElement,
  BarController,
  BarElement,
  ScatterController,
  CategoryScale,
  LinearScale,
  Filler,
  Tooltip,
  Legend
);

export type ChartKind = 'line' | 'bar' | 'scatter';

/**
 * Composant réutilisable qui encapsule Chart.js.
 * Entrées (@Input) : type, libellés, valeurs, couleur, objectif...
 * Sortie (@Output) : pointClick, l'index du point cliqué.
 */
@Component({
  selector: 'app-chart',
  standalone: true,
  template: `<div class="chart-box" [style.height.px]="height"><canvas #canvas></canvas></div>`,
  styles: [`.chart-box { position: relative; width: 100%; }`],
})
export class ChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() type: ChartKind = 'line';
  @Input() labels: string[] = [];
  @Input() values: (number | null)[] = [];
  /** Pour le nuage de points (type scatter). */
  @Input() points: { x: number; y: number }[] = [];
  @Input() label = '';
  @Input() color = '#0d9488';
  @Input() unit = '';
  /** Si défini, une ligne pointillée horizontale indique l'objectif. */
  @Input() goal: number | null = null;
  @Input() xTitle = '';
  @Input() yTitle = '';
  @Input() height = 280;

  /**
   * Seconde courbe facultative (comparaison de deux suivis sur le même repère).
   * Si `values2` est vide, le graphique se comporte exactement comme avant.
   */
  @Input() values2: (number | null)[] = [];
  @Input() label2 = '';
  @Input() color2 = '#f59e0b';
  @Input() unit2 = '';
  /** true : la seconde courbe a son propre axe vertical, à droite (unités différentes). */
  @Input() dualAxis = false;
  @Input() y2Title = '';

  @Output() pointClick = new EventEmitter<number>();

  @ViewChild('canvas') private canvas?: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;

  constructor() {
    // Redessine le graphique quand on change de thème (couleurs du texte et de la grille)
    const theme = inject(ThemeService);
    effect(() => {
      theme.theme();
      queueMicrotask(() => this.render());
    });
  }

  ngAfterViewInit(): void {
    this.render();
  }

  ngOnChanges(): void {
    this.render();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private render(): void {
    if (!this.canvas) {
      return;
    }
    this.chart?.destroy();
    this.chart = new Chart(this.canvas.nativeElement, this.buildConfig());
  }

  private buildConfig(): ChartConfiguration {
    const css = getComputedStyle(document.documentElement);
    const text = css.getPropertyValue('--text-muted').trim() || '#64748b';
    const grid = css.getPropertyValue('--border').trim() || '#e2e8f0';
    const unit = this.unit ? ` ${this.unit}` : '';
    const unit2 = this.unit2 ? ` ${this.unit2}` : '';
    const hasSecond = this.type === 'line' && this.values2.length > 0;
    /** Unité affichée dans l'infobulle, une par jeu de données. */
    const units: string[] = [];

    const datasets: ChartDataset[] = [];
    if (this.type === 'scatter') {
      datasets.push({
        type: 'scatter',
        label: this.label,
        data: this.points,
        backgroundColor: this.color + 'cc',
        pointRadius: 5,
      });
    } else {
      datasets.push({
        type: this.type,
        label: this.label,
        data: this.values,
        borderColor: this.color,
        backgroundColor: this.type === 'bar' ? this.color + 'bb' : this.color + '22',
        fill: this.type === 'line' && !hasSecond,
        cubicInterpolationMode: 'monotone',
        spanGaps: true,
        pointRadius: this.values.length > 40 ? 0 : 3,
        pointHoverRadius: 6,
        borderRadius: 6,
      } as ChartDataset);
      units.push(unit);
      if (this.goal !== null) {
        datasets.push({
          type: 'line',
          label: 'Objectif',
          data: this.labels.map(() => this.goal),
          borderColor: text,
          borderDash: [6, 6],
          borderWidth: 1.5,
          pointRadius: 0,
          fill: false,
        });
        units.push(unit);
      }
      if (hasSecond) {
        datasets.push({
          type: 'line',
          label: this.label2,
          data: this.values2,
          yAxisID: this.dualAxis ? 'y2' : 'y',
          borderColor: this.color2,
          backgroundColor: this.color2,
          fill: false,
          cubicInterpolationMode: 'monotone',
          spanGaps: true,
          pointRadius: this.values2.length > 40 ? 0 : 3,
          pointHoverRadius: 6,
        } as ChartDataset);
        units.push(unit2);
      }
    }

    return {
      type: this.type,
      data: { labels: this.type === 'scatter' ? undefined : this.labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 400 },
        interaction: { mode: this.type === 'scatter' ? 'nearest' : 'index', intersect: false },
        onClick: (_event, elements) => {
          if (elements.length) {
            this.pointClick.emit(elements[0].index);
          }
        },
        plugins: {
          legend: { display: hasSecond, labels: { color: text, usePointStyle: true } },
          tooltip: {
            callbacks: {
              label: (ctx) =>
                this.type === 'scatter'
                  ? `${ctx.parsed.x} / ${ctx.parsed.y}`
                  : `${ctx.dataset.label} : ${ctx.parsed.y ?? '—'}${units[ctx.datasetIndex] ?? unit}`,
            },
          },
        },
        scales: {
          x: {
            type: this.type === 'scatter' ? 'linear' : 'category',
            title: { display: !!this.xTitle, text: this.xTitle, color: text },
            ticks: { color: text, maxRotation: 0, autoSkip: true, maxTicksLimit: 10 },
            grid: { display: this.type === 'scatter', color: grid },
          },
          y: {
            beginAtZero: true,
            title: { display: !!this.yTitle, text: this.yTitle, color: text },
            ticks: { color: text },
            grid: { color: grid },
          },
          // Axe de droite, utilisé seulement par la seconde courbe en mode « deux axes »
          y2: {
            display: hasSecond && this.dualAxis,
            position: 'right',
            beginAtZero: true,
            title: { display: !!this.y2Title, text: this.y2Title, color: text },
            ticks: { color: text },
            grid: { drawOnChartArea: false },
          },
        },
      },
    } as ChartConfiguration;
  }
}
