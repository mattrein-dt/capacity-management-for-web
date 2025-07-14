import React from 'react';
import { CategoricalBarChart } from '@dynatrace/strato-components-preview/charts';
import { Heading } from '@dynatrace/strato-components/typography';

export const Forecast = ({label, metric, coreData}) => {
  const thresholdData = [
    { category: 'Low Traffic Average', value: coreData[`${metric}Lower`] },
    { category: 'Current Average', value: coreData[`${metric}Median`] },
    { category: 'High Traffic Average', value: coreData[`${metric}Higher`] },
    { category: 'Forecast Average', value: coreData[`${metric}Forecasted`] },
  ];

  console.log(thresholdData)

  return (
    <>
    <Heading level={6}>{label}</Heading>
    <CategoricalBarChart layout="horizontal" data={thresholdData} height={150}>
      <CategoricalBarChart.Threshold
        data={{ min: 0, max: 80 }}
        color="#00D26A"
      />
      <CategoricalBarChart.Threshold
        data={{ min: 80, max: 90 }}
        color="#FCD53F"
      />
      <CategoricalBarChart.Threshold
        data={{ min: 90, max: 100 }}
        color="#F8312F"
      />
      <CategoricalBarChart.Legend hidden={true} />
    </CategoricalBarChart>
    </>
  );
};