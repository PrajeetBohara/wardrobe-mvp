// // /app/index.tsx
// import type { Session } from '@supabase/supabase-js';
// import { Redirect } from 'expo-router';
// import React, { useEffect, useState } from 'react';
// import { ActivityIndicator, Alert, Button, StyleSheet, Text, TextInput, View } from 'react-native';
// import { supabase } from '../lib/supabase';


// export default function Index() {
//   const [session, setSession] = useState<Session | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     supabase.auth.getSession().then(({ data }) => {
//       setSession(data.session ?? null);
//       setLoading(false);
//     });
//     const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
//       setSession(sess);
//       setLoading(false);
//     });
//     return () => sub.subscription.unsubscribe();
//   }, []);

//   if (loading) {
//     return (
//       <View style={styles.center}><ActivityIndicator /></View>
//     );
//   }
// if (!session) return <AuthScreen />;
// // When signed in, jump to the Wardrobe tab
// return <Redirect href="/(tabs)/wardrobe" />;

// }

// function AuthScreen() {
//   const [mode, setMode] = useState<'login' | 'signup'>('login');
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');

//   async function submit() {
//     try {
//       if (!email || !password) {
//         Alert.alert('Missing info', 'Enter email and password.');
//         return;
//       }
//       if (mode === 'signup') {
//         const { error } = await supabase.auth.signUp({ email, password });
//         if (error) throw error;
//         Alert.alert('Signup success', 'If confirmation is required, check your email.');
//       } else {
//         const { error } = await supabase.auth.signInWithPassword({ email, password });
//         if (error) throw error;
//       }
//     } catch (e: any) {
//       Alert.alert('Auth error', e.message);
//     }
//   }

//   return (
//     <View style={styles.container}>
//       <Text style={styles.h1}>Wardrobe MVP</Text>
//       <TextInput style={styles.input} placeholder="email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
//       <TextInput style={styles.input} placeholder="password" secureTextEntry value={password} onChangeText={setPassword} />
//       <Button title={mode === 'signup' ? 'Sign up' : 'Log in'} onPress={submit} />
//       <View style={{ height: 10 }} />
//       <Button title={mode === 'signup' ? 'Have an account? Log in' : 'New here? Sign up'} onPress={() => setMode(mode === 'signup' ? 'login' : 'signup')} />
//     </View>
//   );
// }

// function HomeScreen({ onSignOut }: { onSignOut: () => void }) {
//   const [email, setEmail] = useState('');

//   useEffect(() => {
//     supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ''));
//   }, []);

//   return (
//     <View style={styles.container}>
//       <Text style={styles.h1}>You’re logged in 🎉</Text>
//       <Text style={{ marginBottom: 16 }}>Email: {email}</Text>
//       <Button title="Sign out" onPress={onSignOut} />
//       {/* We'll add tabs (Wardrobe / Suggest / Profile) next */}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
//   container: { flex: 1, padding: 24, justifyContent: 'center' },
//   h1: { fontSize: 22, fontWeight: '700', marginBottom: 16, textAlign: 'center' },
//   input: { borderWidth: 1, borderColor: '#ccc', padding: 12, borderRadius: 8, marginBottom: 12 },
// });
