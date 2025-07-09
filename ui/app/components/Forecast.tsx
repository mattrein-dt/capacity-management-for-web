import React from 'react';
import { CategoricalBarChart } from '@dynatrace/strato-components-preview/charts';
import Colors from '@dynatrace/strato-design-tokens/colors';
import { Heading } from '@dynatrace/strato-components/typography';

const thresholdData = [
  { category: 'Low Traffic Average', value: 5 },
  { category: 'Current Average', value: 56 },
  { category: 'High Traffic Average', value: 280 },
  { category: 'Forecast Average', value: 129 },
];

export const Forecast = () => {
  return (
    <>
    <Heading level={6}>Label</Heading>
    <CategoricalBarChart layout="horizontal" data={thresholdData} height={150}>
      <CategoricalBarChart.Threshold
        data={{ min: 50, max: 150 }}
        color={Colors.Charts.Threshold.Bad.Default}
        strokeOnly
      />
      <CategoricalBarChart.Threshold
        data={{ min: 200, max: 245 }}
        color={Colors.Charts.Threshold.Warning.Default}
        strokeOnly
      />
      <CategoricalBarChart.Legend hidden={true} />
    </CategoricalBarChart>
    </>
  );
};