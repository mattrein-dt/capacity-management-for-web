import React, { useEffect, useRef, useState } from 'react';
import './CapacitySlider.css';
import { Label } from '@dynatrace/strato-components-preview/forms';
import { Heading } from '@dynatrace/strato-components/typography';

const generateTicks = () => {
    const ticks: number[] = [];
    for (let i = 0; i <= 100; i += 5) ticks.push(i);
    for (let i = 150; i <= 500; i += 50) ticks.push(i);
    for (let i = 600; i <= 1000; i += 100) ticks.push(i);
    for (let i = 2000; i <= 5000; i += 1000) ticks.push(i);
    return ticks;
};

const ticks: number[] = generateTicks();

const interpolateValue = (position: number) => {
    const lowerIndex = Math.floor(position);
    const upperIndex = Math.ceil(position);

    if (lowerIndex === upperIndex) return ticks[lowerIndex];

    const lowerTick = ticks[lowerIndex];
    const upperTick = ticks[upperIndex];
    const fraction = position - lowerIndex;

    return lowerTick + (upperTick - lowerTick) * fraction;
};

const CapacitySlider = ({ value, onCapacityChange }) => {
    const [position, setPosition] = useState<number>(20); // float between 0 and ticks.length - 1

    const interpolatedValue = interpolateValue(position);

    const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = parseFloat(e.target.value);
        setPosition(newValue);
        onCapacityChange(interpolateValue(newValue))
    };

    const handleLabelClick = (tick: number) => {
        const index = ticks.indexOf(tick);
        if (index !== -1) setPosition(index);
        onCapacityChange(interpolateValue(index))
    };

    const labelWidthPercent = 100 / ticks.length - 1;
    const sliderPadding = `${labelWidthPercent / 2}%`;
    const sliderWidth = `${100 - labelWidthPercent}%`;

    return (
        <div className="slider-container sticky-header">
            <Label style={{ paddingBottom: '20px', width: '100%' }}><Heading level={6} style={{ textAlign: 'center' }}>Traffic Percentage: {Math.round(interpolatedValue)}</Heading></Label>
            {/* <div>
                <strong>Slider Position:</strong> {position.toFixed(2)} &nbsp;
                <strong>Interpolated Value:</strong> {Math.round(interpolatedValue)}
            </div> */}
            <input
                type="range"
                min={0}
                max={ticks.length - 1}
                step={0.01}
                value={position}
                onChange={handleSliderChange}
                className="slider"
                style={{ marginLeft: sliderPadding, width: sliderWidth }}
            />

            <div className="labels">
                {ticks.map((tick, i) => (
                    <div
                        key={tick}
                        className={`label ${Math.round(position) === i ? 'active' : ''}`}
                        onClick={() => handleLabelClick(tick)}
                    >
                        {tick}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CapacitySlider;
