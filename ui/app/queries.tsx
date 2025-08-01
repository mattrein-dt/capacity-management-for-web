/* eslint-disable no-secrets/no-secrets */

export const CORE_METRIC = `dt.host.cpu.system`


export const TENANT_QUERY = `fetch dt.entity.environment
| fields dt.system.environment
| fields tenantId = dt.system.environment`

export const HOSTS_QUERY = `fetch dt.entity.host
| fields entity.name
| filterOut isNull(entity.name)
| sort entity.name asc
| summarize distinctHostNames = collectDistinct(entity.name)`

export const DATA_QUERY = (hosts) => {
  return `timeseries {
  trafficLoad = avg(${CORE_METRIC}),
  original.singleValue = avg(${CORE_METRIC}, scalar: true),
  cpuUsage = avg(dt.host.cpu.usage),
  memoryUsage = avg(dt.host.memory.usage),
  diskRead = avg(dt.host.disk.read_time),
  diskWrite = avg(dt.host.disk.write_time),
  diskFree = avg(dt.host.disk.free),
      filter:{
        dt.entity.host in [
          fetch dt.entity.host
          | filter matchesValue(entity.name, {${hosts.map(host => `"${host}"`).join(", ")}})
          | fields id
        ]      
      }
},
union: TRUE,
interval: 5m

// TRAFFIC LOAD
| fieldsAdd original.Median = arrayAvg(trafficLoad)
| fieldsAdd original.AvgLowerThanMedian = arrayAvg(iCollectArray(if(trafficLoad[] < original.Median, trafficLoad[], else:null)))
| fieldsAdd original.AvgHigherThanMedian = arrayAvg(iCollectArray(if(trafficLoad[] > original.Median, trafficLoad[], else:null)))
| fieldsAdd original.Minimum = arrayMin(trafficLoad)
| fieldsAdd original.Maximum = arrayMax(trafficLoad)
| fieldsAdd trafficLoad.singleValue = 2 * (original.singleValue - original.Minimum) / (original.Maximum - original.Minimum)
| fieldsAdd trafficLoad.Median = 2 * (original.Median - original.Minimum) / (original.Maximum - original.Minimum)
| fieldsAdd trafficLoad.AvgLowerThanMedian = 2 * (original.AvgLowerThanMedian - original.Minimum) / (original.Maximum - original.Minimum)
| fieldsAdd trafficLoad.AvgHigherThanMedian = 2 * (original.AvgHigherThanMedian - original.Minimum) / (original.Maximum - original.Minimum)
| fieldsAdd trafficLoad.PercentChange = 100 * (trafficLoad.AvgHigherThanMedian - trafficLoad.AvgLowerThanMedian) / (trafficLoad.AvgLowerThanMedian)

// | fieldsAdd trafficLoad.PercentChange = 100 * (trafficLoad.AvgHigherThanMedian - trafficLoad.AvgLowerThanMedian) / (trafficLoad.AvgLowerThanMedian)


// CPU
| fieldsAdd cpuUsage.Median = arrayAvg(cpuUsage)
| fieldsAdd cpuUsage.AvgLowerThanMedian = arrayAvg(iCollectArray(if(cpuUsage[] < cpuUsage.Median, cpuUsage[], else: null)))
| fieldsAdd cpuUsage.AvgHigherThanMedian = arrayAvg(iCollectArray(if(cpuUsage[] > cpuUsage.Median, cpuUsage[], else: null)))
| fieldsAdd cpuUsage.PercentChange = 100 * (cpuUsage.AvgHigherThanMedian - cpuUsage.AvgLowerThanMedian) / (cpuUsage.AvgLowerThanMedian)

// MEMORY
| fieldsAdd memoryUsage.Median = arrayAvg(memoryUsage)
| fieldsAdd memoryUsage.AvgLowerThanMedian = arrayAvg(iCollectArray(if(memoryUsage[] < memoryUsage.Median, memoryUsage[], else: null)))
| fieldsAdd memoryUsage.AvgHigherThanMedian = arrayAvg(iCollectArray(if(memoryUsage[] > memoryUsage.Median, memoryUsage[], else: null)))
| fieldsAdd memoryUsage.PercentChange = 100 * (memoryUsage.AvgHigherThanMedian - memoryUsage.AvgLowerThanMedian) / (memoryUsage.AvgLowerThanMedian)

// DISK READ
| fieldsAdd diskRead.Median = arrayAvg(diskRead)
| fieldsAdd diskRead.AvgLowerThanMedian = arrayAvg(iCollectArray(if(diskRead[] < diskRead.Median, diskRead[], else: null)))
| fieldsAdd diskRead.AvgHigherThanMedian = arrayAvg(iCollectArray(if(diskRead[] > diskRead.Median, diskRead[], else: null)))
| fieldsAdd diskRead.PercentChange = 100 * (diskRead.AvgHigherThanMedian - diskRead.AvgLowerThanMedian) / (diskRead.AvgLowerThanMedian)
| fieldsAdd diskRead.Min = arrayMin(diskRead)
| fieldsAdd diskRead.Max = arrayMax(diskRead)

// DISK WRITE
| fieldsAdd diskWrite.Median = arrayAvg(diskWrite)
| fieldsAdd diskWrite.AvgLowerThanMedian = arrayAvg(iCollectArray(if(diskWrite[] < diskWrite.Median, diskWrite[], else: null)))
| fieldsAdd diskWrite.AvgHigherThanMedian = arrayAvg(iCollectArray(if(diskWrite[] > diskWrite.Median, diskWrite[], else: null)))
| fieldsAdd diskWrite.PercentChange = 100 * (diskWrite.AvgHigherThanMedian - diskWrite.AvgLowerThanMedian) / (diskWrite.AvgLowerThanMedian)
| fieldsAdd diskWrite.Min = arrayMin(diskWrite)
| fieldsAdd diskWrite.Max = arrayMax(diskWrite)

// DISK FREE
| fieldsAdd diskFree.Median = arrayAvg(diskFree)
| fieldsAdd diskFree.AvgLowerThanMedian = arrayAvg(iCollectArray(if(diskFree[] < diskFree.Median, diskFree[], else: null)))
| fieldsAdd diskFree.AvgHigherThanMedian = arrayAvg(iCollectArray(if(diskFree[] > diskFree.Median, diskFree[], else: null)))
| fieldsAdd diskFree.PercentChange = 100 * (diskFree.AvgHigherThanMedian - diskFree.AvgLowerThanMedian) / (diskFree.AvgLowerThanMedian)

| fields 
  timeframe, interval,

  load.name = "Traffic",
  load.singleValue = trafficLoad.singleValue,
  load.sparkline = trafficLoad,
  load.average = trafficLoad.Median,
  load.low = trafficLoad.AvgLowerThanMedian,
  load.high = trafficLoad.AvgHigherThanMedian,
  load.percentChange = trafficLoad.PercentChange,

  trafficLoadMedian = trafficLoad.Median,
  trafficLoadAvgLowerThanMedian = trafficLoad.AvgLowerThanMedian,
  trafficLoadAvgHigherThanMedian = trafficLoad.AvgHigherThanMedian,
  trafficLoadPercentChange = trafficLoad.PercentChange,


  cpuPercentChange = cpuUsage.PercentChange,
  cpuLower = cpuUsage.AvgLowerThanMedian,
  cpuMedian = cpuUsage.Median,
  cpuHigher = cpuUsage.AvgHigherThanMedian,
  
  
  memoryPercentChange = memoryUsage.PercentChange,
  memoryLower = memoryUsage.AvgLowerThanMedian,
  memoryMedian = memoryUsage.Median,
  memoryHigher = memoryUsage.AvgHigherThanMedian,
  
  
  diskReadPercentChange = diskRead.PercentChange,
  diskReadLower = diskRead.AvgLowerThanMedian,
  diskReadMedian = diskRead.Median,
  diskReadHigher = diskRead.AvgHigherThanMedian,
  
  diskWritePercentChange = diskWrite.PercentChange,
  diskWriteLower = diskWrite.AvgLowerThanMedian,
  diskWriteMedian = diskWrite.Median,
  diskWriteHigher = diskWrite.AvgHigherThanMedian,
  
  
  diskFreePercentChange = diskFree.PercentChange,
  diskFreeLower = diskFree.AvgLowerThanMedian,
  diskFreeMedian = diskFree.Median,
  diskFreeHigher = diskFree.AvgHigherThanMedian,


  metric1.name = "CPU",
  metric1.type = "percent",
  metric1.low = cpuUsage.AvgLowerThanMedian,
  metric1.average = cpuUsage.Median,
  metric1.high = cpuUsage.AvgHigherThanMedian,
  metric1.percentChange = cpuUsage.PercentChange,
  metric1.thresholds = array(80,90),

  metric2.name = "Memory",
  metric2.type = "percent",
  metric2.percentChange = memoryUsage.PercentChange,
  metric2.low = memoryUsage.AvgLowerThanMedian,
  metric2.average = memoryUsage.Median,
  metric2.high = memoryUsage.AvgHigherThanMedian,
  metric2.thresholds = array(80,90),

  metric3.name = "Disk Read",
  metric3.type = "time",
  metric3.percentChange = diskRead.PercentChange,
  metric3.low = diskRead.AvgLowerThanMedian,
  metric3.average = diskRead.Median,
  metric3.high = diskRead.AvgHigherThanMedian,
  metric3.thresholds = array(80.0, 100.0),
  metric3.max = diskRead.Max,
  
  metric4.name = "Disk Write",
  metric4.type = "time",
  metric4.percentChange = diskWrite.PercentChange,
  metric4.low = diskWrite.AvgLowerThanMedian,
  metric4.average = diskWrite.Median,
  metric4.high = diskWrite.AvgHigherThanMedian,
  metric4.thresholds = array(800.0,1000.0),
  metric4.max = diskWrite.Max,
  
  metric5.name = "Disk Free",
  metric5.type = "percent",
  metric5.percentChange = diskFree.PercentChange,
  metric5.low = diskFree.AvgLowerThanMedian,
  metric5.average = diskFree.Median,
  metric5.high = diskFree.AvgHigherThanMedian,
  metric5.thresholds = array(80,90)
`
}



export const TRAFFIC_LOAD_QUERY = (hosts) => {

 return `timeseries {
trafficLoad = avg(${CORE_METRIC}),
    filter:{
      dt.entity.host in [
        fetch dt.entity.host
          | filter matchesValue(entity.name, {${hosts.map(host => `"${host}"`).join(", ")}})
        | fields id
      ]      
    }
},
interval: 5m
| fieldsAdd original.Median = arrayAvg(trafficLoad)
| fieldsAdd original.AvgLowerThanMedian = arrayAvg(iCollectArray(if(trafficLoad[] < original.Median, trafficLoad[], else:null)))
| fieldsAdd original.AvgHigherThanMedian = arrayAvg(iCollectArray(if(trafficLoad[] > original.Median, trafficLoad[], else:null)))
| fieldsAdd original.Minimum = arrayMin(trafficLoad)
| fieldsAdd original.Maximum = arrayMax(trafficLoad)
| fieldsAdd original.Median = arrayAvg(trafficLoad)
| fieldsAdd trafficLoad.Median = 2 * (original.Median - original.Minimum) / (original.Maximum - original.Minimum)
| fieldsAdd trafficLoad.AvgLowerThanMedian = 2 * (original.AvgLowerThanMedian - original.Minimum) / (original.Maximum - original.Minimum)
| fieldsAdd trafficLoad.AvgLowerThanMedian = 2 * (original.AvgLowerThanMedian - original.Minimum) / (original.Maximum - original.Minimum)
| fieldsAdd trafficLoad.AvgHigherThanMedian = 2 * (original.AvgHigherThanMedian - original.Minimum) / (original.Maximum - original.Minimum)
| fieldsAdd trafficLoad.PercentChange = 100 * (trafficLoad.AvgHigherThanMedian - trafficLoad.AvgLowerThanMedian) / (trafficLoad.AvgLowerThanMedian)

| fields traffic = array(toDouble(trafficLoad.Median), toDouble(trafficLoad.AvgLowerThanMedian), toDouble(trafficLoad.AvgHigherThanMedian), toDouble(trafficLoad.PercentChange))
`
}