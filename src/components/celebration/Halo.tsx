import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Stop } from 'react-native-svg';
import type { Scene } from './scenes';

const stars = [[20,86,3],[38,138,5],[58,65,4],[25,169,2],[84,27,2],
  [261,43,4],[278,113,2],[286,152,4],[305,78,2],[230,171,3],[96,111,3]];

export default React.memo(function Halo({ scene, compact = false }: { scene: Scene; compact?: boolean }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
      <Svg width="100%" height="100%" viewBox="0 0 320 210" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <RadialGradient id="bloom">
            <Stop offset="0" stopColor={scene.glow} stopOpacity=".83" />
            <Stop offset=".55" stopColor={scene.glow} stopOpacity=".22" />
            <Stop offset="1" stopColor={scene.glow} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="ground">
            <Stop offset="0" stopColor="#080014" stopOpacity=".8" />
            <Stop offset="1" stopColor="#080014" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx="160" cy="98" r="117" fill="url(#bloom)" />
        <G stroke="#FFE4A3" strokeWidth=".75" fill="none" opacity={compact ? .36 : .49}>
          <Circle cx="160" cy="103" r="91" />
          <Circle cx="160" cy="103" r="95" strokeDasharray="1 4" />
          {!compact && Array.from({length:24},(_,i)=>(
            <G key={i} rotation={i*15} origin="160,103">
              <Path d="M149 23 Q149 13 160 4 Q171 13 171 23 Q171 31 160 44 Q149 31 149 23Z" />
              <Path d="M160 14 Q170 22 160 33 Q150 22 160 14Z" />
              <Circle cx="160" cy="0" r="1.5" fill="#FFF0BD" />
            </G>
          ))}
        </G>
        <Ellipse cx="160" cy="192" rx="95" ry="12" fill="url(#ground)" />
        {stars.map(([x,y,r],i)=>(
          <Path key={i} fill="#FFECAC" d={`M${x} ${y-r*1.5} q0 ${r*1.5} ${r} ${r*1.5} q-${r} 0 -${r} ${r*1.5} q0 -${r*1.5} -${r} -${r*1.5} q${r} 0 ${r} -${r*1.5}`} />
        ))}
      </Svg>
    </View>
  );
});
