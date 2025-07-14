export const HOSTS_QUERY = `fetch dt.entity.host
| fields entity.name
| filterOut isNull(entity.name)
| sort entity.name asc
| summarize distinctHostNames = collectDistinct(entity.name)`

export const TOTAL_TRAFFIC_QUERY = `timeseries {
Traffic = avg(dt.host.cpu.load),
    filter:{
      dt.entity.host in [
        fetch dt.entity.host
        | filter matchesValue(entity.name, $Host)
        | fields id
      ]      
    }
}
| fieldsAdd Traffic.Median = arrayAvg(Traffic)
| fieldsAdd Traffic.AvgLowerThanMedian = arrayAvg(iCollectArray(if(Traffic[] < Traffic.Median, Traffic[], else:null)))
| fieldsAdd Traffic.AvgHigherThanMedian = arrayAvg(iCollectArray(if(Traffic[] > Traffic.Median, Traffic[], else:null)))
| fieldsAdd Traffic.PercentChange = 100 * (Traffic.AvgHigherThanMedian - Traffic.AvgLowerThanMedian) / (Traffic.AvgLowerThanMedian)
| fields array(Traffic.Median, Traffic.AvgLowerThanMedian, Traffic.AvgHigherThanMedian, Traffic.PercentChange)
`

export const CPU_FORECAST_QUERY = ``