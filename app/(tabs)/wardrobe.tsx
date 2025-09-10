// /app/(tabs)/wardrobe.tsx
import { decode } from 'base64-arraybuffer';
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import { Alert, Button, FlatList, Image, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { supabase } from '../lib/supabase';


type Item = {
  id: string;
  image_url: string;
  category: 'top' | 'bottom' | 'shoes' | 'outerwear';
  color: string | null;
  warmth_score: number | null;
  waterproof: boolean | null;
  style_tags: string[] | null;
  created_at: string;
};

export default function Wardrobe() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [category, setCategory] = useState<'top' | 'bottom' | 'shoes' | 'outerwear'>('top');
  const [color, setColor] = useState('');
  const [warmth, setWarmth] = useState('0');
  const [waterproof, setWaterproof] = useState(false);
  const [styleTags, setStyleTags] = useState(''); // csv: casual,streetwear
  const [items, setItems] = useState<Item[]>([]);

  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return Alert.alert('Permission needed', 'We need access to your photos.');
    const res = await ImagePicker.launchImageLibraryAsync({ quality: 0.8 });
    if (!res.canceled) setImageUri(res.assets[0].uri);
  }

  async function refreshItems() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) Alert.alert('Load error', error.message);
    else setItems((data as Item[]) || []);
  }

  useEffect(() => { refreshItems(); }, []);

  async function saveItem() {
    try {
      if (!imageUri) return Alert.alert('No image', 'Pick an image first.');
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Upload to Storage
// Read the picked image as Base64, convert to ArrayBuffer, then upload
const base64 = await FileSystem.readAsStringAsync(imageUri, { encoding: FileSystem.EncodingType.Base64 });

// Decide file extension & content type
const fileExt = imageUri.split('.').pop()?.split('?')[0] || 'jpg';
const contentType = fileExt.toLowerCase() === 'png' ? 'image/png' : 'image/jpeg';

// Create a unique path in your bucket
const path = `${user.id}/${Date.now()}.${fileExt}`;

// Convert base64 -> ArrayBuffer
const arrayBuffer = decode(base64);

// Upload to Supabase Storage
const { error: upErr } = await supabase
  .storage
  .from('wardrobe')
  .upload(path, arrayBuffer, { contentType, upsert: false });

if (upErr) throw upErr;

// Get a public URL for the saved file
const { data: urlData } = supabase.storage.from('wardrobe').getPublicUrl(path);
const publicUrl = urlData.publicUrl;


      // Insert DB row
      const tags = styleTags.split(',').map(t => t.trim()).filter(Boolean);
      const { error: insErr } = await supabase.from('items').insert({
        user_id: user.id,
        image_url: publicUrl,
        category,
        color,
        warmth_score: parseInt(warmth || '0', 10),
        waterproof,
        style_tags: tags
      });
      if (insErr) throw insErr;

      // Reset form + refresh list
      setImageUri(null);
      setColor('');
      setWarmth('0');
      setWaterproof(false);
      setStyleTags('');
      await refreshItems();
      Alert.alert('Saved', 'Item added to your wardrobe.');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  }

  const ItemCard = ({ item }: { item: Item }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.image_url }} style={{ width: 100, height: 100, borderRadius: 8 }} />
      <View style={{ marginLeft: 12, flex: 1 }}>
        <Text style={styles.bold}>{item.category}</Text>
        <Text>Color: {item.color || '-'}</Text>
        <Text>Warmth: {item.warmth_score ?? 0}</Text>
        <Text>Tags: {(item.style_tags || []).join(', ')}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.h1}>Add Item</Text>
      {imageUri && <Image source={{ uri: imageUri }} style={{ width: '100%', height: 200, borderRadius: 12, marginBottom: 8 }} />}
      <Button title="Pick Image" onPress={pickImage} />

      <View style={styles.row}>
        <Text style={styles.label}>Category</Text>
        <View style={styles.pills}>
          {(['top','bottom','shoes','outerwear'] as const).map(c => (
            <Text key={c} onPress={() => setCategory(c)} style={[styles.pill, category===c && styles.pillActive]}>{c}</Text>
          ))}
        </View>
      </View>

      <TextInput placeholder="Color (e.g., black)" style={styles.input} value={color} onChangeText={setColor} />
      <TextInput placeholder="Warmth score (−5 to 5)" keyboardType="numeric" style={styles.input} value={warmth} onChangeText={setWarmth} />

      <View style={styles.row}>
        <Text style={styles.label}>Waterproof</Text>
        <Switch value={waterproof} onValueChange={setWaterproof} />
      </View>

      <TextInput placeholder="Style tags (csv: casual,streetwear)" style={styles.input} value={styleTags} onChangeText={setStyleTags} />
      <Button title="Save Item" onPress={saveItem} />

      <Text style={[styles.h1,{marginTop:16}]}>Your Items</Text>
      <FlatList data={items} keyExtractor={(it) => it.id} renderItem={({ item }) => <ItemCard item={item} />} />
    </View>
  );
}

const styles = StyleSheet.create({
  container:{ flex:1, padding:16 },
  h1:{ fontSize:18, fontWeight:'600', marginVertical:8 },
  input:{ borderWidth:1, borderColor:'#ccc', padding:10, borderRadius:8, marginVertical:6 },
  row:{ flexDirection:'row', alignItems:'center', justifyContent:'space-between', marginVertical:6 },
  label:{ fontWeight:'500' },
  card:{ flexDirection:'row', padding:10, borderWidth:1, borderColor:'#eee', borderRadius:12, marginVertical:6, backgroundColor:'#fff' },
  bold:{ fontWeight:'600' },
  pills:{ flexDirection:'row' },
  pill:{ paddingHorizontal:10, paddingVertical:6, borderWidth:1, borderColor:'#ccc', borderRadius:999, marginHorizontal:4 },
  pillActive:{ backgroundColor:'#000', color:'#fff', borderColor:'#000' }
});
