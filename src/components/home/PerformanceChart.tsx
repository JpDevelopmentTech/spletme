import { useMemo } from "react";
import { motion } from "framer-motion";
import ReactApexChart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import es from "apexcharts/dist/locales/es.json";
import { formatStreams, formatCurrency } from "@/utils/format.utils";
import type { DataPoint } from "@/hooks/useHomeDashboard";
import { EASE_OUT, remainingDelay, useDashboardIntro, useReveal } from "./dashboardIntro";

interface PerformanceChartProps {
  points: DataPoint[];
  /** Periodo elegido en la página: 7d y 30d llegan por día, el resto por mes. */
  timeframe: string;
  /** La serie del periodo todavía no ha llegado. */
  loading?: boolean;
  /** Segundos desde el montaje en los que entra el panel. */
  at?: number;
}

const AXIS_LABEL = { colors: "rgba(255,255,255,0.5)", fontSize: "11px" };
const INCOME_COLOR = "#FF5C00";
const STREAMS_COLOR = "#F7EDE6";

/**
 * Evolución conjunta de ingresos y streams en el periodo, manteniendo el estilo
 * de área suave y los colores propios de cada serie.
 */
export function PerformanceChart({ points, timeframe, loading = false, at = 0 }: PerformanceChartProps) {
  const reveal = useReveal(at);
  const intro = useDashboardIntro();
  const daily = timeframe === "7d" || timeframe === "30d";

  const series = useMemo(
    () => [
      {
        name: "Ingresos",
        data: points.map((p) => Number(p.income.toFixed(2))),
      },
      {
        name: "Streams",
        data: points.map((p) => p.streams),
      },
    ],
    [points],
  );

  const options: ApexOptions = useMemo(() => {
    const formatDate = (iso: string) =>
      new Date(iso).toLocaleDateString("es", {
        timeZone: "UTC",
        ...(daily ? { day: "numeric", month: "short" } : { month: "short", year: "numeric" }),
      });

    return {
      chart: {
        type: "area",
        toolbar: { show: false },
        zoom: { enabled: false },
        background: "transparent",
        fontFamily: '"Bricolage Grotesque", Poppins, sans-serif',
        locales: [es],
        defaultLocale: "es",
        // En la entrada, la subida del área de ApexCharts acompaña al barrido de
        // abajo. Después, sus transiciones son las que cuentan qué cambió al
        // pasar a otro periodo.
        animations: {
          enabled: !intro.reduced,
          easing: "easeout",
          speed: 700,
          animateGradually: { enabled: false },
          dynamicAnimation: { enabled: true, speed: 450 },
        },
      },
      colors: [INCOME_COLOR, STREAMS_COLOR],
      stroke: { width: 2.5, curve: "smooth" },
      fill: {
        type: "gradient",
        gradient: { shadeIntensity: 0, opacityFrom: 0.42, opacityTo: 0, stops: [0, 100] },
      },
      markers: { size: 0, strokeColors: "#FFFFFF", strokeWidth: 2.5, hover: { size: 6 } },
      dataLabels: { enabled: false },
      grid: {
        borderColor: "rgba(255,255,255,0.09)",
        strokeDashArray: 0,
        xaxis: { lines: { show: false } },
        yaxis: { lines: { show: true } },
        padding: { left: 4, right: 8 },
      },
      xaxis: {
        type: "datetime",
        categories: points.map((p) => p.date),
        labels: {
          style: AXIS_LABEL,
          datetimeUTC: true,
          format: daily ? "d MMM" : "MMM yyyy",
        },
        axisBorder: { show: false },
        axisTicks: { show: false },
        crosshairs: { show: true, stroke: { color: "rgba(255,255,255,0.5)", width: 1, dashArray: 0 } },
        tooltip: { enabled: false },
      },
      yaxis: [
        {
          seriesName: "Ingresos",
          min: 0,
          tickAmount: 3,
          labels: {
            style: AXIS_LABEL,
            formatter: (val: number) => `$${Math.round(val)}`,
          },
        },
        {
          seriesName: "Streams",
          opposite: true,
          min: 0,
          tickAmount: 3,
          labels: {
            style: AXIS_LABEL,
            formatter: (val: number) => formatStreams(val),
          },
        },
      ],
      tooltip: {
        shared: true,
        custom: ({ dataPointIndex }: { dataPointIndex: number }) => {
          const point = points[dataPointIndex];
          if (!point) return "";
          return `<div class="glass-menu flex flex-col gap-1 rounded-xl px-3 pb-2.5 pt-2">
            <div class="text-[11px] text-white/65">${formatDate(point.date)}</div>
            <div class="flex items-center gap-2 font-mono text-[13.5px] font-medium text-white">
              <span class="h-2 w-2 rounded-full" style="background-color:${INCOME_COLOR}"></span>
              <span>${formatCurrency(point.income)}</span>
            </div>
            <div class="flex items-center gap-2 font-mono text-[13.5px] font-medium text-white">
              <span class="h-2 w-2 rounded-full" style="background-color:${STREAMS_COLOR}"></span>
              <span>${formatStreams(point.streams)} streams</span>
            </div>
          </div>`;
        },
      },
      legend: { show: false },
    };
  }, [points, daily, intro.reduced]);

  /**
   * El área se descubre de izquierda a derecha, en el sentido del tiempo: se lee
   * como la serie dibujándose. Al terminar se quita el recorte, que si no
   * cortaría el tooltip en los bordes.
   */
  const sweep =
    intro.reduced
      ? {}
      : {
          initial: { clipPath: "inset(0 100% 0 0)" },
          animate: { clipPath: "inset(0 0% 0 0)", transitionEnd: { clipPath: "none" } },
          transition: {
            duration: intro.full ? 1.1 : 0.5,
            delay: intro.full ? remainingDelay(intro.startedAt, at + 0.2) : 0,
            ease: EASE_OUT,
          },
        };

  return (
    <motion.section
      {...reveal}
      className="glass flex min-w-0 flex-1 flex-col gap-[18px] rounded-[32px] px-7 py-6"
      data-tour="analytics-chart"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-display text-[19px] font-medium tracking-[-0.005em] text-white">Rendimiento</h2>
          <p className="text-[12.5px] text-white/65">
            Ingresos y streams por {daily ? "día" : "mes"}
          </p>
        </div>
        <div className="flex items-center gap-4 rounded-full bg-black/[0.22] px-4 py-2 text-[12px] font-medium text-white/85">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: INCOME_COLOR }} />
            Ingresos
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STREAMS_COLOR }} />
            Streams
          </span>
        </div>
      </div>

      <div className="chart-glass h-[240px]">
        {points.length === 0 && loading ? (
          <ChartSkeleton />
        ) : points.length === 0 ? (
          <div className="flex h-full items-center justify-center text-[13px] text-white/50">
            Sin datos en este periodo
          </div>
        ) : (
          <motion.div {...sweep} className="h-full">
            <ReactApexChart options={options} series={series} type="area" height="100%" width="100%" />
          </motion.div>
        )}
      </div>
    </motion.section>
  );
}

/** Las líneas guía del gráfico, latiendo, mientras llega la serie. */
function ChartSkeleton() {
  return (
    <div className="flex h-full flex-col justify-between py-2" aria-busy="true" aria-label="Cargando el rendimiento">
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="h-px w-full animate-pulse bg-white/[0.12]" />
      ))}
    </div>
  );
}
