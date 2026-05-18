<!-- 贡献图表组件,使用ECharts展示文章发布热力图 -->
<script setup lang="ts">
import * as echarts from "echarts/core";
import { HeatmapChart } from "echarts/charts";
import {
  TooltipComponent,
  VisualMapComponent,
  CalendarComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

echarts.use([
  HeatmapChart,
  TooltipComponent,
  VisualMapComponent,
  CalendarComponent,
  CanvasRenderer,
]);
import { ref, watch, nextTick, computed, onMounted } from "vue";

interface Post {
  date: string;
}

interface Props {
  posts: Post[];
  range?: string;
  cellSize?: [number, number];
  height?: string;
  colors?: string[];
  darkColors?: string[];
}

const props = withDefaults(defineProps<Props>(), {
  range: "year",
  cellSize: () => [20, 20],
  height: "260px",
  colors: () => ["#d1d5db", "#c6e48b", "#7bc96f", "#239a3b", "#196127"],
  darkColors: () => ["#374151", "#0e4429", "#006d32", "#26a641", "#39d353"],
});

const chartRef = ref<HTMLDivElement>();
const contributeChart = ref<echarts.ECharts>();

const isDark = ref(false);

const today = new Date();
const beforeOnYear = new Date(today.getTime() - 364 * 24 * 60 * 60 * 1000);

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const contributeList = computed(() => {
  const contributeObject: Record<string, number> = {};

  props.posts.forEach(item => {
    if (!item.date) return;

    const date = item.date.substring(0, 10);
    if (contributeObject[date]) {
      contributeObject[date]++;
    } else {
      contributeObject[date] = 1;
    }
  });

  const contributeDays = Object.keys(contributeObject);

  return contributeDays.map((item: string) => [item, contributeObject[item]]).reverse();
});

const option = {
  tooltip: {
    formatter: function (params: any) {
      return `${params.value[0]} <br/> ${params.value[1]} 篇文章`;
    },
  },
  visualMap: {
    show: false,
    min: 0,
    max: 5,
    inRange: {
      color: props.colors,
    },
  },
  calendar: {
    left: "center",
    itemStyle: {
      color: props.colors[0],
      borderWidth: 5,
      borderColor: "#fff",
      shadowBlur: 0,
    },
    cellSize: props.cellSize,
    range: [formatDate(beforeOnYear), formatDate(today)],
    splitLine: true,
    dayLabel: {
      firstDay: 7,
      nameMap: "ZH",
      color: "#3c3c43",
    },
    monthLabel: {
      color: "#3c3c43",
    },
    yearLabel: {
      show: true,
      position: "top",
      color: "#3c3c43",
    },
  },
  series: {
    type: "heatmap",
    coordinateSystem: "calendar",
    data: [],
  },
};

const renderChart = (data: any) => {
  const currentColors = isDark.value ? props.darkColors : props.colors;
  const labelColor = isDark.value ? "#9ca3af" : "#3c3c43";

  option.calendar.itemStyle.borderColor = isDark.value ? "#1b1b1f" : "#fff";
  option.calendar.itemStyle.color = currentColors[0];
  option.calendar.dayLabel.color = labelColor;
  option.calendar.monthLabel.color = labelColor;
  option.calendar.yearLabel.color = labelColor;
  option.visualMap.inRange.color = currentColors;

  if (contributeChart.value) {
    echarts.dispose(contributeChart.value);
  }

  if (chartRef.value) {
    contributeChart.value = echarts.init(chartRef.value);
  }

  option.series.data = data;
  contributeChart.value?.setOption(option);
};

const checkDarkMode = () => {
  const html = document.documentElement;
  isDark.value = html.classList.contains("dark");
};

const initChart = () => {
  checkDarkMode();
  if (chartRef.value) {
    renderChart(contributeList.value);
  }
};

const handleResize = () => {
  contributeChart.value?.resize();
  renderChart(contributeList.value);
};

watch(
  contributeList,
  async newValue => {
    await nextTick();
    renderChart(newValue);
  },
  { flush: "post" }
);

watch(isDark, async () => {
  await nextTick();
  renderChart(contributeList.value);
});

onMounted(() => {
  initChart();

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          requestAnimationFrame(() => {
            try {
              renderChart(contributeList.value);
            } catch (error) {
              console.error("初始化图表失败:", error);
            }
          });
        }
      });
    },
    { threshold: 0.1 }
  );

  if (chartRef.value) {
    observer.observe(chartRef.value);
  }

  window.addEventListener("resize", handleResize);

  const mutationObserver = new MutationObserver(() => {
    checkDarkMode();
  });

  mutationObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
});
</script>

<template>
  <div class="contribute-chart" :style="{ height }">
    <div ref="chartRef" class="chart-box"></div>
  </div>
</template>

<style scoped>
.contribute-chart {
  width: 100%;
  margin-bottom: 32px;
}

.chart-box {
  margin: auto;
  width: 100%;
  height: 100%;
}
</style>
