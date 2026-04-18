<template>
  <div ref="chartRef" :style="{ width: width, height: height }"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  title: {
    type: String,
    default: ''
  },
  xAxis: {
    type: Array,
    default: () => []
  },
  seriesName: {
    type: String,
    default: '数据'
  },
  color: {
    type: String,
    default: '#5470c6'
  },
  width: {
    type: String,
    default: '100%'
  },
  height: {
    type: String,
    default: '300px'
  },
  yAxisName: {
    type: String,
    default: ''
  },
  xAxisName: {
    type: String,
    default: ''
  },
  showArea: {
    type: Boolean,
    default: true
  },
  smooth: {
    type: Boolean,
    default: true
  }
})

const chartRef = ref(null)
let chartInstance = null

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return
  
  chartInstance = echarts.init(chartRef.value)
  
  const option = {
    title: {
      text: props.title,
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'normal'
      }
    },
    tooltip: {
      trigger: 'axis',
      formatter: function(params) {
        const time = params[0].name
        const value = params[0].value
        const unit = props.yAxisName
        return `${time}<br/>${props.seriesName}: ${value}${unit}`
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: props.title ? '15%' : '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: props.xAxis.length > 0 ? props.xAxis : props.data.map((_, index) => `时间${index + 1}`),
      name: props.xAxisName,
      nameTextStyle: {
        padding: [5, 0, 0, 0]
      },
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: props.yAxisName,
      nameTextStyle: {
        padding: [0, 0, 0, 0]
      }
    },
    series: [
      {
        name: props.seriesName,
        type: 'line',
        smooth: props.smooth,
        data: props.data,
        itemStyle: {
          color: props.color
        },
        areaStyle: props.showArea ? {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: props.color + '40' },
            { offset: 1, color: props.color + '00' }
          ])
        } : null
      }
    ]
  }
  
  chartInstance.setOption(option)
}

// 更新图表
const updateChart = () => {
  if (!chartInstance) return
  
  const option = {
    xAxis: {
      data: props.xAxis.length > 0 ? props.xAxis : props.data.map((_, index) => `时间${index + 1}`)
    },
    series: [
      {
        data: props.data
      }
    ]
  }
  
  chartInstance.setOption(option)
}

// 处理窗口大小变化
const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
  }
  window.removeEventListener('resize', handleResize)
})

// 监听数据变化
watch(() => props.data, () => {
  updateChart()
}, { deep: true })

watch(() => props.xAxis, () => {
  updateChart()
}, { deep: true })
</script>