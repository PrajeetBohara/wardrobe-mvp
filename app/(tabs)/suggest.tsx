// /app/(tabs)/suggest.tsx
import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, Image, StyleSheet, Text, View } from 'react-native';
import { suggestOutfit, type Item } from '../../.vscode/utils/ruleEngine';
import { supabase } from '../lib/supabase';

type Weather = { tMaxC: number; precipPct: number };

export default function Suggest() {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [loadingSuggest, setLoadingSuggest] = useState(false);
  const [outfit, setOutfit] = useState<{ top: Item|null; bottom: Item|null; shoes: Item|null; outerwear: Item|null } | null>(null);

  useEffect(() => { fetchWeather(); }, []);

  async function fetchWeather() {
    try {
      setLoadingWeather(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Location is required for weather.');
        setLoadingWeather(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = loc.coords;

      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,precipitation_probability_mean&timezone=auto`;
      const json = await fetch(url).then(r => r.json());
      const tMaxC = json?.daily?.temperature_2m_max?.[0];
      const precipPct = json?.daily?.precipitation_probability_mean?.[0];

      if (typeof tMaxC !== 'number' || typeof precipPct !== 'number') {
        throw new Error('Weather unavailable for this location.');
      }

      setWeather({ tMaxC, precipPct });
    } catch (e: any) {
      Alert.alert('Weather error', e.message ?? String(e));
    } finally {
      setLoadingWeather(false);
    }
  }

  async function makeSuggestion() {
    try {
      setLoadingSuggest(true);
      if (!weather) await fetchWeather();
      const w = weather ?? { tMaxC: 20, precipPct: 0 };

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: items, error } = await supabase
        .from('items')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;

      // stylePrefs could come from profile later; leave [] to allow all
      const result = suggestOutfit((items as Item[]) || [], { ...w, stylePrefs: [] });
      if (!result.top && !result.bottom && !result.shoes && !result.outerwear) {
        Alert.alert('Not enough items', 'Add at least a top, bottom, and shoes.');
      }
      setOutfit(result);
    } catch (e: any) {
      Alert.alert('Suggest error', e.message ?? String(e));
    } finally {
      setLoadingSuggest(false);
    }
  }

  const Img = ({ url }: { url?: string }) =>
    url ? <Image source={{ uri: url }} style={styles.img} /> : <View style={[styles.img, styles.placeholder]} />;

  return (
    <View style={{ flex:1, padding:16 }}>
      <Text style={styles.h1}>Today’s Weather</Text>
      {loadingWeather ? (
        <ActivityIndicator />
      ) : weather ? (
        <Text>Max: {weather.tMaxC}°C • Precip: {weather.precipPct}%</Text>
      ) : (
        <Text>Weather not loaded</Text>
      )}

      <View style={{ height:12 }} />
      <Button title={loadingSuggest ? 'Suggesting...' : 'Suggest Outfit'} onPress={makeSuggestion} disabled={loadingSuggest} />

      {outfit && (
        <>
          <Text style={[styles.h1,{marginTop:16}]}>Suggested</Text>
          <View style={styles.row}>
            <View style={styles.col}><Text style={styles.label}>Top</Text><Img url={outfit.top?.image_url} /></View>
            <View style={styles.col}><Text style={styles.label}>Bottom</Text><Img url={outfit.bottom?.image_url} /></View>
          </View>
          <View style={styles.row}>
            <View style={styles.col}><Text style={styles.label}>Shoes</Text><Img url={outfit.shoes?.image_url} /></View>
            <View style={styles.col}><Text style={styles.label}>Outerwear</Text><Img url={outfit.outerwear?.image_url} /></View>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  h1:{ fontSize:18, fontWeight:'600' },
  row:{ flexDirection:'row', gap:12, marginTop:8 },
  col:{ flex:1 },
  label:{ fontWeight:'500', marginBottom:6 },
  img:{ width:'100%', height:140, borderRadius:12, backgroundColor:'#eee' },
  placeholder:{ backgroundColor:'#ddd' },
});
