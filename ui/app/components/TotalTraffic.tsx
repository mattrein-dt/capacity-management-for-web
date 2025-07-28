import React from 'react';
import {
  Formatter,
  SingleValue,
  Timeseries,
  TrendIndicatorColors,
} from '@dynatrace/strato-components-preview/charts';
import { Threshold } from '@dynatrace/strato-components-preview/core';
import Colors from '@dynatrace/strato-design-tokens/colors';
import {
  ConvertibleUnit,
  FormatOptions,
  Unit,
  units,
} from '@dynatrace-sdk/units';
import { convertToTimeseries } from '@dynatrace/strato-components-preview/conversion-utilities';

const cpuUsageWithGaps: Timeseries[] = [
  {
    name: ['pl1l-vh48.example.com', 'HYPERVISOR-CC7CFC844F787622'],
    unit: 'percent',
    datapoints: [
      {
        start: new Date('Tue, 05 Apr 2022 12:18:00 UTC'),
        end: new Date('Tue, 12 Apr 2022 12:19:00 UTC'),
        value: 51,
      },
      {
        start: new Date('Tue, 12 Apr 2022 12:19:00 UTC'),
        end: new Date('Tue, 19 Apr 2022 12:20:00 UTC'),
        value: 49.29,
      },
      {
        start: new Date('Tue, 19 Apr 2022 12:20:00 UTC'),
        end: new Date('Tue, 26 Apr 2022 12:21:00 UTC'),
        value: 51.98,
      },
      {
        start: new Date('Tue, 03 May 2022 12:22:00 UTC'),
        end: new Date('Tue, 10 May 2022 12:23:00 UTC'),
        value: 46.71,
      },
      {
        start: new Date('Tue, 10 May 2022 12:23:00 UTC'),
        end: new Date('Tue, 17 May 2022 12:24:00 UTC'),
        value: 33.81,
      },
      {
        start: new Date('Tue, 17 May 2022 12:24:00 UTC'),
        end: new Date('Tue, 24 May 2022 12:25:00 UTC'),
        value: 41.57,
      },
      {
        start: new Date('Tue, 24 May 2022 12:26:00 UTC'),
        end: new Date('Tue, 31 May 2022 12:27:00 UTC'),
        value: 43.63,
      },
      {
        start: new Date('Tue, 31 May 2022 12:27:00 UTC'),
        end: new Date('Tue, 07 Jun 2022 12:28:00 UTC'),
        value: 44.81,
      },
    ],
  },
  {
    name: ['pl1l-vh93.example.com', 'HYPERVISOR-610F030E04740015'],
    unit: 'percent',
    datapoints: [
      {
        start: new Date('Tue, 12 Apr 2022 12:19:00 UTC'),
        end: new Date('Tue, 19 Apr 2022 12:20:00 UTC'),
        value: 25.54,
      },
      {
        start: new Date('Tue, 19 Apr 2022 12:20:00 UTC'),
        end: new Date('Tue, 26 Apr 2022 12:21:00 UTC'),
        value: 21.88,
      },
      {
        start: new Date('Tue, 26 Apr 2022 12:21:00 UTC'),
        end: new Date('Tue, 03 May 2022 12:22:00 UTC'),
        value: 24.62,
      },
      {
        start: new Date('Tue, 03 May 2022 12:22:00 UTC'),
        end: new Date('Tue, 10 May 2022 12:23:00 UTC'),
        value: 40,
      },
      {
        start: new Date('Tue, 24 May 2022 12:25:00 UTC'),
        end: new Date('Tue, 24 May 2022 12:26:00 UTC'),
        value: 12.15,
      },
      {
        start: new Date('Tue, 24 May 2022 12:26:00 UTC'),
        end: new Date('Tue, 31 May 2022 12:27:00 UTC'),
        value: 23,
      },
      {
        start: new Date('Tue, 31 May 2022 12:27:00 UTC'),
        end: new Date('Tue, 07 Jun 2022 12:28:00 UTC'),
        value: 35.65,
      },
    ],
  },
  {
    name: ['pl1i-vh41.example.com', 'HYPERVISOR-CC7EFC844F606622'],
    unit: 'percent',
    datapoints: [
      {
        start: new Date('Tue, 05 Apr 2022 12:18:00 UTC'),
        end: new Date('Tue, 12 Apr 2022 12:19:00 UTC'),
        value: 36.84,
      },
      {
        start: new Date('Tue, 12 Apr 2022 12:19:00 UTC'),
        end: new Date('Tue, 19 Apr 2022 12:20:00 UTC'),
        value: 31.77,
      },
      {
        start: new Date('Tue, 19 Apr 2022 12:20:00 UTC'),
        end: new Date('Tue, 26 Apr 2022 12:21:00 UTC'),
        value: 79.15,
      },
      {
        start: new Date('Tue, 10 May 2022 12:23:00 UTC'),
        end: new Date('Tue, 17 May 2022 12:24:00 UTC'),
        value: 1.18,
      },
      {
        start: new Date('Tue, 17 May 2022 12:24:00 UTC'),
        end: new Date('Tue, 24 May 2022 12:25:00 UTC'),
        value: 77.79,
      },
      {
        start: new Date('Tue, 24 May 2022 12:25:00 UTC'),
        end: new Date('Tue, 24 May 2022 12:26:00 UTC'),
        value: 1.56,
      },
      {
        start: new Date('Tue, 24 May 2022 12:26:00 UTC'),
        end: new Date('Tue, 31 May 2022 12:27:00 UTC'),
        value: 69.07,
      },
      {
        start: new Date('Tue, 31 May 2022 12:27:00 UTC'),
        end: new Date('Tue, 07 Jun 2022 12:28:00 UTC'),
        value: 66.87,
      },
    ],
  },
];
const formatter: Formatter | FormatOptions<Unit, ConvertibleUnit> = {
  input: units.amount.one,
  output: units.amount.one,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
};

const percentFormatter: Formatter | FormatOptions<Unit, ConvertibleUnit> = {
  input: units.percentage.percent,
  output: units.percentage.percent,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
};

const thresholds: Threshold[] = [
  {
    comparator: 'less-than-or-equal-to',
    value: 10,
    color: Colors.Text.Critical.Default,
  },
  {
    comparator: 'greater-than-or-equal-to',
    value: 40,
    color: Colors.Text.Success.Default,
  },
];
const trendColorsOverride: TrendIndicatorColors = {
  upward: Colors.Text.Success.Default,
  neutral: Colors.Charts.Categorical.Color07.Default,
  downward: Colors.Text.Warning.Default,
};

export const TotalTraffic = ({ data, queryResult }: any) => {

  // if (!data?.records) {
  //   return (
  //     <div
  //       style={{
  //         outlineOffset: '1px',
  //         width: '300px',
  //         height: '200px',
  //       }}
  //     >
  //       <SingleValue
  //         data={0.0}
  //         label={'Traffic'}
  //         formatter={formatter}
  //         color={Colors.Text.Primary.Default}
  //         alignment={'center'}
  //         loading
  //       >
  //         <SingleValue.Sparkline
  //           data={cpuUsageWithGaps  }
  //           color={Colors.Charts.Categorical.Color07.Default}
  //           variant="area"
  //           showTicks={false}
  //           gapPolicy={'gap'}
  //         />
  //         <SingleValue.Trend
  //           direction={'upward'}
  //           showIcon={true}
  //           value={60.27}
  //           inverseTrend={'color'}
  //           colorsOverride={trendColorsOverride}
  //           formatter={percentFormatter}
  //         />
  //       </SingleValue>
  //     </div>
  //   )
  // }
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
        {/* <SingleValue.Trend
          direction={'upward'}
          showIcon={true}
          value={60.27}
          inverseTrend={'color'}
          colorsOverride={trendColorsOverride}
          formatter={percentFormatter}
        /> */}
      </SingleValue>
    </div>
  );
};