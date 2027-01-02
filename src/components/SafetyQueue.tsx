import React, { useState } from 'react';
import { Alert, Button, Modal, FlatList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import admin from '../api/adminClient';
import { useTheme } from '../theme/ThemeContext';

type Case = {
  id: string; kind: 'chat' | 'age' | 'child' | 'safety' | 'deletion'; details: string;
  membership_no: string; mobile: string; created_at: string; decision: string | null;
};

export default function SafetyQueue() {
  const { colors: c } = useTheme();
  const insets = useSafeAreaInsets();
  const [visible, show] = useState(false);
  const [approved, setApproved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [rows, setRows] = useState<Case[]>([]);
  const [more, setMore] = useState(false);
  async function load(grants: boolean, before?: string) {
    setBusy(true);
    setFailed(false);
    if (!before) { setRows([]); setMore(false); }
    setApproved(grants);
    try {
      const { data } = await admin.get('/admin/safety', { params: { approved: grants, before } });
      setRows(old => before ? [...old, ...data.cases] : data.cases);
      setMore(data.cases.length === 50);
    } catch { setFailed(true); }
    finally { setBusy(false); }
  }
  function decide(item: Case, decision: string) {
    Alert.alert('#' + item.id + ' · ' + decision,
      decision === 'approved' ? 'Have you independently verified that this individual is 18 or older and controls this number?'
      : item.kind === 'deletion' ? 'Confirm identity verification, deletion processing and communication with the requester are complete. Closing this case does not delete data.'
      : decision === 'closed' ? 'Confirm investigation and any necessary removal, suspension or escalation are complete. Closing alone takes no enforcement action.'
      : 'Remove or deny access for this person?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: async () => {
          setBusy(true);
          try {
            await admin.post('/admin/safety/' + item.id, { decision });
            await load(approved);
          } catch { Alert.alert('Action failed. Refresh and retry.'); setBusy(false); }
        } }
      ]);
  }
  return <>
    <Button title="Safety, deletion & age requests" onPress={() => { show(true); load(false); }} />
    <Modal visible={visible} onRequestClose={() => show(false)}>
      <View style={{ flex: 1, backgroundColor: c.bg, paddingHorizontal: 16, paddingTop: insets.top + 10, paddingBottom: insets.bottom + 12, gap: 10 }}>
        <Button title="Back to reports" onPress={() => show(false)} />
        <Button disabled={busy} title={approved ? 'Show pending cases' : 'Manage adult access'} onPress={() => load(!approved)} />
        <Text style={{ color: c.text }}>{approved ? 'Verified members' : 'Pending cases · Review child safety reports urgently'}</Text>
        {failed && <Button title="Retry loading" onPress={() => load(approved)} />}
        <FlatList data={rows} refreshing={busy} onRefresh={() => { if (!busy) load(approved); }}
          keyExtractor={item => String(item.id)}
          ListEmptyComponent={!busy && !failed ? <Text style={{ color: c.text }}>No cases</Text> : null}
          ListFooterComponent={more ? <Button disabled={busy} title="Load more" onPress={() => load(approved, rows[rows.length - 1].id)} /> : null}
          renderItem={({ item }) => <View style={{ backgroundColor: c.card, padding: 14, marginVertical: 6, gap: 10 }}>
            <Text style={{ color: c.text, fontWeight: 'bold' }}>#{item.id} · {item.kind.toUpperCase()} · {new Date(item.created_at).toLocaleString()}</Text>
            <Text style={{ color: c.text }}>{item.membership_no} · {item.mobile}</Text>
            <Text selectable style={{ color: c.text }}>{item.details}</Text>
            {item.kind !== 'age' ? <Button disabled={busy} title="Close after review" onPress={() => decide(item, 'closed')} />
              : item.decision === 'approved' ? <Button disabled={busy} title="Revoke" onPress={() => decide(item, 'revoked')} />
              : <>
                <Button disabled={busy} title="Verify adult" onPress={() => decide(item, 'approved')} />
                <Button disabled={busy} title="Deny" onPress={() => decide(item, 'denied')} />
              </>}
          </View>} />
      </View>
    </Modal>
  </>;
}
