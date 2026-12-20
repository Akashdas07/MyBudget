import React, {useState} from 'react';
import {Pressable, Text, View, useWindowDimensions} from 'react-native';
import Svg, {Circle, Line, Path} from 'react-native-svg';
import {TrendPoint} from '../features/reports/chartData';
import {money} from '../utils/finance';
import {usePalette} from '../theme/theme';

export function LineChart({data}: {data: TrendPoint[]}) {
  const palette = usePalette();
  const {width: screenWidth} = useWindowDimensions();
  const [selected, setSelected] = useState<number | null>(null);
  if (!data.length) return <Text style={{color: palette.muted}}>No dates in this range.</Text>;

  const width = Math.max(240, screenWidth - 82);
  const highestAmount = Math.max(0, ...data.map(point => point.amount));
  const max = Math.max(1, highestAmount);
  const x = (index: number) => 12 + (data.length === 1 ? (width - 24) / 2 : index * (width - 24) / (data.length - 1));
  const y = (amount: number) => 140 - amount / max * 120;
  const line = data.map((point, index) => `${index ? 'L' : 'M'} ${x(index)} ${y(point.amount)}`).join(' ');
  const area = `${line} L ${x(data.length - 1)} 140 L ${x(0)} 140 Z`;
  const labels = Array.from(new Set([0, Math.floor((data.length - 1) / 4), Math.floor((data.length - 1) / 2), Math.floor((data.length - 1) * 3 / 4), data.length - 1]));

  return <View>
    <Text style={{color: palette.muted, textAlign: 'right', fontSize: 11}}>{money(highestAmount)}</Text>
    <View style={{width, height: 160, alignSelf: 'center'}}>
      <Svg width={width} height={160}>
        {[20, 80, 140].map(value => <Line key={value} x1={0} x2={width} y1={value} y2={value} stroke={palette.border} strokeWidth={1} strokeDasharray="3,4"/>)}
        <Path d={area} fill={palette.soft}/>
        <Path d={line} fill="none" stroke={palette.primary} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"/>
        {data.map((point, index) => <Circle key={index} cx={x(index)} cy={y(point.amount)} r={selected === index ? 7 : 4} fill={palette.primary} stroke={palette.card} strokeWidth={2}/>)}
      </Svg>
      {data.map((point, index) => <Pressable
        key={index}
        accessibilityRole="button"
        accessibilityLabel={`${point.detail}: ${money(point.amount)}`}
        onPress={() => setSelected(index)}
        style={{position: 'absolute', left: x(index) - 18, top: y(point.amount) - 18, width: 36, height: 36}}
      />)}
    </View>
    <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
      {labels.map(index => <Text key={index} style={{color: palette.muted, fontSize: 10}}>{data[index].label}</Text>)}
    </View>
    <Text style={{color: palette.primary, fontWeight: '700', textAlign: 'center', marginTop: 12}}>
      {selected === null ? 'Tap a point to see its amount' : `${data[selected].detail}: ${money(data[selected].amount)}`}
    </Text>
  </View>;
}
