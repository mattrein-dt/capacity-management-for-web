import React from 'react';
import {
  Formatter,
  SingleValue,
} from '@dynatrace/strato-components-preview/charts';
import Colors from '@dynatrace/strato-design-tokens/colors';
import {
  ConvertibleUnit,
  FormatOptions,
  Unit,
  units,
} from '@dynatrace-sdk/units';
import { convertToTimeseries } from '@dynatrace/strato-components-preview/conversion-utilities';

const formatter: Formatter | FormatOptions<Unit, ConvertibleUnit> = {
  input: units.amount.one,
  output: units.amount.one,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
};

export const TotalTraffic = ({ data, queryResult }: any) => {
  const timeseriesData = convertToTimeseries(queryResult.records, queryResult.types);

  return (
    <div
      style={{
        outlineOffset: '1px',
        width: '300px',
        height: '200px',
      }}
    >
      <SingleValue
        data={data.singleValue}
        label={'Traffic'}
        formatter={formatter}
        color={Colors.Text.Primary.Default}
        alignment={'center'}

      >
        <SingleValue.Sparkline
          data={timeseriesData}
          color={Colors.Charts.Categorical.Color07.Default}
          variant="area"
          showTicks={false}
          gapPolicy={'gap'}
        />
      </SingleValue>
    </div>
  );
};