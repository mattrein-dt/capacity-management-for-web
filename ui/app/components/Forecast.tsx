import React from 'react';
import { CategoricalBarChart } from '@dynatrace/strato-components-preview/charts';
import { Heading } from '@dynatrace/strato-components/typography';

export const Forecast = ({label, metric, coreData, min=0, max=100, thresholds=[0,80,90,100]}) => {
  const hasData = coreData[`${metric}Lower`] && coreData[`${metric}Median`] && coreData[`${metric}Higher`];
  const thresholdData = [
    { category: 'Low Traffic Average', value: coreData[`${metric}Lower`] },
    { category: 'Current Average', value: coreData[`${metric}Median`] },
    { category: 'High Traffic Average', value: coreData[`${metric}Higher`] },
    { category: 'Forecast Low', value: coreData[`${metric}ForecastedLow`] },
    { category: 'Forecast Average', value: coreData[`${metric}Forecasted`] },
    { category: 'Forecast High', value: coreData[`${metric}ForecastedHigh`] },
  ];


  let internalMax = Math.max(coreData[`${metric}ForecastedHigh`], coreData[`${metric}Higher`], max)
  internalMax *= 1.05
  return (
    <>
    <Heading level={6}>{label}</Heading>
    <CategoricalBarChart layout="horizontal" data={hasData ? thresholdData : []} height={150} colorPaletteMode='multi-color' colorPalette="blue-steel-inverted">
      <CategoricalBarChart.ValueAxis min={min} max={internalMax}/>
      <CategoricalBarChart.Threshold
        data={{ min: thresholds[0], max: thresholds[1] }}
        color="#00D26A"
      />
      <CategoricalBarChart.Threshold
        data={{ min: thresholds[1], max: thresholds[2] }}
        color="#FCD53F"
      />
      <CategoricalBarChart.Threshold
        data={{ min: thresholds[2], max: internalMax }}
        color="#F8312F"
      />
      <CategoricalBarChart.Legend hidden={true} />
    </CategoricalBarChart>
    </>
  );
};