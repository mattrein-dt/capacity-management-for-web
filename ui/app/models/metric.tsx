export class Values {
    public average: number;
    public low: number;
    public high: number;
    public percentChange: number;

    constructor(average, low, high, percentChange) {
        this.average = average;
        this.low = low;
        this. high = high;
        this.percentChange = percentChange;
    }

    public calculateForecast(value: number, percentChange: number, trafficLoadPercentChange, trafficPercent) {
        const forecast = value * (1 + trafficPercent * (percentChange / trafficLoadPercentChange) / 100);
        return Math.max(0, Math.min(100, forecast))
  }

    public generateForecast(load: Metric, trafficPercent: number, high: number): Values {
        const values = {
            average: this.calculateForecast(this.average, this.percentChange, load.current.percentChange, trafficPercent),
            low: this.calculateForecast(this.low, this.percentChange, load.current.percentChange, trafficPercent),
            high: this.calculateForecast(this.high, this.percentChange, load.current.percentChange, trafficPercent),
        } as Values
        values.percentChange = 100 * (values.high - values.low) / values.high
        return values
    }
}
export class Metric {
    public name: string;
    public type: string;
    public current: Values;
    public forecast: Values;
    public thresholds: number[];
    public max?: number;

    constructor(name: string, type: string, current: Values, thresholds: number[], max?: number) {
        this.name = name;
        this.type = type;
        this.current = current;
        this.thresholds = thresholds;
        this.max = max;
    }

    public calculateForecasts(load: Metric, trafficPercent: number) {
        this.forecast = this.current.generateForecast(load, trafficPercent, this.current.high)
    }

}