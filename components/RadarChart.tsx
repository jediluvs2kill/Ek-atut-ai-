
import React from 'react';
import {
  Radar, RadarChart, PolarGrid,
  PolarAngleAxis, ResponsiveContainer
} from 'recharts';
import { Scorecard } from '../types';

interface Props {
  scorecard: Scorecard;
}

const EKRadarChart: React.FC<Props> = ({ scorecard }) => {
  const data = [
    { subject: 'BUILD', A: scorecard.build, fullMark: 30 },
    { subject: 'GOVERN', A: scorecard.govern, fullMark: 30 },
    { subject: 'PURGE', A: scorecard.purge, fullMark: 30 },
  ];

  return (
    <div className="w-full h-64 md:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke="#333" />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: '#888', fontSize: 12, fontWeight: 'bold' }} 
          />
          <Radar
            name="EK-ATUT"
            dataKey="A"
            stroke="#ef4444"
            fill="#ef4444"
            fillOpacity={0.4}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default EKRadarChart;
