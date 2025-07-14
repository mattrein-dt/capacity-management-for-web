/* eslint-disable no-secrets/no-secrets */
export const HOSTS_QUERY = `fetch dt.entity.host
| fields entity.name
| filterOut isNull(entity.name)
| sort entity.name asc
| summarize distinctHostNames = collectDistinct(entity.name)`

export const TOTAL_TRAFFIC_QUERY = `timeseries { avg(dt.host.cpu.load), value.A = avg(dt.host.cpu.load, scalar: true) }`

export const DATA_QUERY = (hosts) => {
  return `timeseries {
  trafficLoad = avg(dt.host.cpu.load),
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
| fieldsAdd trafficLoad.Median = arrayAvg(trafficLoad)
| fieldsAdd trafficLoad.AvgLowerThanMedian = arrayAvg(iCollectArray(if(trafficLoad[] < trafficLoad.Median, trafficLoad[], else:null)))
| fieldsAdd trafficLoad.AvgHigherThanMedian = arrayAvg(iCollectArray(if(trafficLoad[] > trafficLoad.Median, trafficLoad[], else:null)))
| fieldsAdd trafficLoad.PercentChange = 100 * (trafficLoad.AvgHigherThanMedian - trafficLoad.AvgLowerThanMedian) / (trafficLoad.AvgLowerThanMedian)


// CPU
| fieldsAdd cpuUsage.Median = arrayAvg(cpuUsage)
| fieldsAdd cpuUsage.AvgLowerThanMedian = arrayAvg(iCollectArray(if(cpuUsage[] < cpuUsage.Median, cpuUsage[], else: null)))
| fieldsAdd cpuUsage.AvgHigherThanMedian = arrayAvg(iCollectArray(if(cpuUsage[] > cpuUsage.Median, cpuUsage[], else: null)))
| fieldsAdd cpuUsage.PercentChange = 100 * (cpuUsage.AvgHigherThanMedian - cpuUsage.AvgLowerThanMedian) / (cpuUsage.AvgLowerThanMedian)
// | fieldsAdd ForecastedCPU = cpuUsage.Median*(1 + toDouble($TrafficChangePercent)*(cpuUsage.PercentChange/toDouble(array($TrafficLoad)[3]))/100)

// MEMORY
| fieldsAdd memoryUsage.Median = arrayAvg(memoryUsage)
| fieldsAdd memoryUsage.AvgLowerThanMedian = arrayAvg(iCollectArray(if(memoryUsage[] < memoryUsage.Median, memoryUsage[], else: null)))
| fieldsAdd memoryUsage.AvgHigherThanMedian = arrayAvg(iCollectArray(if(memoryUsage[] > memoryUsage.Median, memoryUsage[], else: null)))
| fieldsAdd memoryUsage.PercentChange = 100 * (memoryUsage.AvgHigherThanMedian - memoryUsage.AvgLowerThanMedian) / (memoryUsage.AvgLowerThanMedian)
// | fieldsAdd ForecastedMem = memoryUsage.Median*(1 + toDouble($TrafficChangePercent)*(memoryUsage.PercentChange/toDouble(array($TrafficLoad)[3]))/100)

// DISK READ
| fieldsAdd diskRead.Median = arrayAvg(diskRead)
| fieldsAdd diskRead.AvgLowerThanMedian = arrayAvg(iCollectArray(if(diskRead[] < diskRead.Median, diskRead[], else: null)))
| fieldsAdd diskRead.AvgHigherThanMedian = arrayAvg(iCollectArray(if(diskRead[] > diskRead.Median, diskRead[], else: null)))
| fieldsAdd diskRead.PercentChange = 100 * (diskRead.AvgHigherThanMedian - diskRead.AvgLowerThanMedian) / (diskRead.AvgLowerThanMedian)
// | fieldsAdd ForecastedDiskRead = diskRead.Median*(1 + toDouble($TrafficChangePercent)*(diskRead.PercentChange/toDouble(array($TrafficLoad)[3]))/100)

// DISK WRITE
| fieldsAdd diskWrite.Median = arrayAvg(diskWrite)
| fieldsAdd diskWrite.AvgLowerThanMedian = arrayAvg(iCollectArray(if(diskWrite[] < diskWrite.Median, diskWrite[], else: null)))
| fieldsAdd diskWrite.AvgHigherThanMedian = arrayAvg(iCollectArray(if(diskWrite[] > diskWrite.Median, diskWrite[], else: null)))
| fieldsAdd diskWrite.PercentChange = 100 * (diskWrite.AvgHigherThanMedian - diskWrite.AvgLowerThanMedian) / (diskWrite.AvgLowerThanMedian)
// | fieldsAdd ForecastedDiskWrite = diskWrite.Median*(1 + toDouble($TrafficChangePercent)*(diskWrite.PercentChange/toDouble(array($TrafficLoad)[3]))/100)

// DISK FREE
| fieldsAdd diskFree.Median = arrayAvg(diskFree)
| fieldsAdd diskFree.AvgLowerThanMedian = arrayAvg(iCollectArray(if(diskFree[] < diskFree.Median, diskFree[], else: null)))
| fieldsAdd diskFree.AvgHigherThanMedian = arrayAvg(iCollectArray(if(diskFree[] > diskFree.Median, diskFree[], else: null)))
| fieldsAdd diskFree.PercentChange = 100 * (diskFree.AvgHigherThanMedian - diskFree.AvgLowerThanMedian) / (diskFree.AvgLowerThanMedian)
// | fieldsAdd ForecastedDiskFree = diskFree.Median*(1 + toDouble($TrafficChangePercent)*(diskFree.PercentChange/toDouble(array($TrafficLoad)[3]))/100)

// OUTPUT ORIGINAL
| fields 
  // ForecastedCPU = arrayMax(array(0, arrayMin(array(ForecastedCPU, 100)))),
  // ForecastedMem = arrayMax(array(0, arrayMin(array(ForecastedMem, 100)))),
  // ForecastedDiskRead = arrayMax(array(0, arrayMin(array(ForecastedDiskRead, 100)))),
  // ForecastedDiskWrite = arrayMax(array(0, arrayMin(array(ForecastedDiskWrite, 100)))),
  // ForecastedDiskFree = arrayMax(array(0, arrayMin(array(ForecastedDiskFree, 100)))),

// NEW OUTPUT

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
  diskFreeHigher = diskFree.AvgHigherThanMedian
`
}