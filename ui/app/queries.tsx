export const HOSTS_QUERY = `fetch dt.entity.host
| fields entity.name
| filterOut isNull(entity.name)
| sort entity.name asc
| summarize distinctHostNames = collectDistinct(entity.name)`

export const TOTAL_TRAFFIC_QUERY = `timeseries { avg(dt.host.cpu.load), value.A = avg(dt.host.cpu.load, scalar: true) }`

export const CPU_FORECAST_QUERY = ``