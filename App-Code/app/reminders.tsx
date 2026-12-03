import React from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { API_CLIENT } from '@/lib/api-client';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { theme } from '@/design-system/theme';

type Reminder = { id?: string; _id?: string; message: string; read: boolean; createdAt: string };

export default function RemindersScreen() {
  const router = useRouter();
  const { token, user } = useAuth();
  const client = useQueryClient();
  const queryKey = ['in-app-reminders', token];
  const reminders = useQuery({
    queryKey,
    enabled: Boolean(token),
    queryFn: async () => (await API_CLIENT.get<Reminder[]>('/notifications', { params: { type: 'reminder' } })).data,
  });
  const markRead = useMutation({
    mutationFn: (id: string) => API_CLIENT.put('/notifications/' + id),
    onSuccess: () => client.invalidateQueries({ queryKey }),
  });

  function goBack() {
    if (router.canGoBack()) router.back();
    else if (user?.role === 'member') router.replace('/(h4)/more');
    else if (user?.role === 'trainer') router.replace('/(h4-trainer)/dashboard');
    else router.replace('/(superadmin)/ops-hub');
  }

  if (!token) return null;
  return <SafeAreaView style={styles.screen}>
    <View style={styles.header}>
      <Pressable accessibilityRole="button" onPress={goBack}><Text style={styles.action}>Back</Text></Pressable>
      <Text accessibilityRole="header" style={styles.title}>Reminders</Text>
      <Pressable accessibilityRole="button" onPress={() => void reminders.refetch()}><Text style={styles.action}>Refresh</Text></Pressable>
    </View>
    {markRead.isError && <Text accessibilityRole="alert" style={styles.empty}>Could not mark this reminder as read. Try again.</Text>}
    {reminders.isPending ? <ActivityIndicator /> : <FlatList
      contentContainerStyle={styles.list}
      data={reminders.data || []}
      refreshing={reminders.isRefetching}
      onRefresh={() => void reminders.refetch()}
      keyExtractor={item => (item.id || item._id)!}
      ListEmptyComponent={<Text style={styles.empty}>{reminders.isError ? 'Could not load reminders. Try refreshing.' : 'You have no reminders yet.'}</Text>}
      renderItem={({ item }) => {
        const [title, ...body] = item.message.split('\n');
        return <View style={[styles.card, !item.read && styles.unread]}>
          <Text style={styles.subject}>{title}</Text>
          {body.length > 0 && <Text style={styles.body}>{body.join('\n')}</Text>}
          <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
          {!item.read && <Pressable accessibilityRole="button" disabled={markRead.isPending} onPress={() => {
            const id = item.id || item._id;
            if (id) markRead.mutate(id);
          }}><Text style={styles.action}>Mark as read</Text></Pressable>}
        </View>;
      }}
    />}
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, marginBottom: 4 },
  title: { color: theme.colors.text, fontSize: 22, fontWeight: '800' },
  action: { color: theme.colors.text, fontWeight: '700', paddingVertical: 8 },
  list: { padding: 16, gap: 12 },
  empty: { color: theme.colors.textSecondary, paddingHorizontal: 16, paddingVertical: 8 },
  card: { backgroundColor: theme.colors.card, borderColor: theme.colors.border, borderWidth: 1, borderRadius: 14, padding: 16 },
  unread: { borderColor: '#A27721' },
  subject: { color: theme.colors.text, fontSize: 16, fontWeight: '800' },
  body: { color: theme.colors.text, marginTop: 6, lineHeight: 22 },
  date: { color: theme.colors.textSecondary, marginTop: 8, fontSize: 12 },
});
