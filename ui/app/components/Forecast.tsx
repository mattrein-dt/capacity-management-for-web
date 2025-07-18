import React from 'react';
import { CategoricalBarChart } from '@dynatrace/strato-components-preview/charts';
import { Heading } from '@dynatrace/strato-components/typography';

export const Forecast = ({label, data}) => {
  console.log(data)
  const hasData = data.current.average && data.current.low && data.current.high;
  const thresholdData = [
    { category: 'Low Traffic Average', value: data.current.low },
    { category: 'Current Average', value: data.current.average },
    { category: 'High Traffic Average', value: data.current.high },
    { category: 'Forecast Low', value: data.forecast.low },
    { category: 'Forecast Average', value: data.forecast.average },
    { category: 'Forecast High', value: data.forecast.high },
  ];


  let internalMax = Math.max(data.forecast.high, data.current.high, (data.max || 100))
  internalMax *= 1.05
  return (
    <>
    <Heading level={6}>{label}</Heading>
    <CategoricalBarChart layout="horizontal" data={hasData ? thresholdData : []} height={150} colorPaletteMode='multi-color' colorPalette="blue-steel-inverted">
      <CategoricalBarChart.ValueAxis min={0} max={internalMax}/>
      <CategoricalBarChart.Threshold
        data={{ min: 0, max: data.thresholds[0] }}
        color="#00D26A"
      />
      <CategoricalBarChart.Threshold
        data={{ min: data.thresholds[0], max: data.thresholds[1] }}
        color="#FCD53F"
      />
      <CategoricalBarChart.Threshold
        data={{ min: data.thresholds[1], max: internalMax }}
        color="#F8312F"
      />
      <CategoricalBarChart.Legend hidden={true} />
    </CategoricalBarChart>
    </>
  );
};