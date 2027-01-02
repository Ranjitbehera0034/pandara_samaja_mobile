import React, { useState, useCallback } from 'react';
import { Alert, Button, ScrollView, Text, TextInput, View, Switch } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import client from '../api/client';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

export function RequestDeletion() {
  const od = useLanguage().lang === 'od';
  const [busy, setBusy] = useState(false);
  const title = od ? 'ଆକାଉଣ୍ଟ ହଟାଇବାକୁ ଅନୁରୋଧ' : 'Request account deletion';
  async function submit() {
    setBusy(true);
    try {
      const { data } = await client.post('/portal/deletion-request', { confirm: true });
      if (!data.id) throw Error();
      Alert.alert(od ? 'ଅନୁରୋଧ ଗ୍ରହଣ କରାଗଲା' : 'Request received for review', '#' + data.id);
    } catch {
      Alert.alert(od ? 'ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ' : 'Retry or request deletion by email', 'nikhilaodishapandarasamaja@gmail.com');
    } finally { setBusy(false); }
  }
  return <Button title={title} disabled={busy} onPress={() => Alert.alert(title,
    od ? 'ଆପଣଙ୍କ ସଦସ୍ୟ ଓ ଫୋନ ନମ୍ବର ଆଡମିନଙ୍କୁ ପଠାଯିବ। ଯାଞ୍ଚ ପରେ ଆକାଉଣ୍ଟ ଓ ସମ୍ବନ୍ଧିତ ତଥ୍ୟ ହଟାଯିବ।'
      : 'Send your membership and phone numbers to administrators to request deletion of your account and associated data? Processing starts after identity verification.',
    [{ text: od ? 'ବାତିଲ' : 'Cancel', style: 'cancel' },
      { text: od ? 'ପଠାନ୍ତୁ' : 'Send request', style: 'destructive', onPress: submit }])} />;
}

export function ReportConcern() {
  const { colors: c } = useTheme();
  const od = useLanguage().lang === 'od';
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState('');
  const [child, setChild] = useState(false);
  const [busy, setBusy] = useState(false);
  async function send() {
    if (busy || !details.trim()) return;
    setBusy(true);
    try {
      const { data } = await client.post('/portal/safety', { child, details: details.trim() });
      if (!data.id) throw Error();
      Alert.alert(od ? 'ରିପୋର୍ଟ ଗ୍ରହଣ କରାଗଲା' : 'Report received', '#' + data.id);
      setDetails('');
      setChild(false);
      setOpen(false);
    } catch {
      Alert.alert(od ? 'ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ' : 'Cannot submit. Retry or email the safety team.', 'nikhilaodishapandarasamaja@gmail.com');
    } finally { setBusy(false); }
  }
  const label = od ? 'ଶିଶୁ ସୁରକ୍ଷା' : 'Child safety concern';
  return <View style={{ padding: 12, gap: 12 }}>
    <Button title={od ? 'ସୁରକ୍ଷା ସମସ୍ୟା ରିପୋର୍ଟ କରନ୍ତୁ' : 'Report a safety concern'} onPress={() => setOpen(!open)} />
    {open && <>
      <Text style={{ color: c.text }}>{od
        ? 'ବ୍ୟକ୍ତି ବା ବିଷୟବସ୍ତୁ, ସ୍ଥାନ ଓ ସମୟ ଲେଖନ୍ତୁ। ଅପବ୍ୟବହାରର ଫଟୋ ବା ଭିଡିଓ ପଠାନ୍ତୁ ନାହିଁ। ଆଡମିନ ଆପଣଙ୍କ ସଦସ୍ୟ ନମ୍ବର ଓ ଫୋନ ନମ୍ବର ଦେଖିପାରିବେ।'
        : 'Identify the person or content, where it appeared and when. Never send abuse images or video. Admins receive your membership and phone numbers.'}</Text>
      <TextInput multiline maxLength={1500} value={details} editable={!busy} onChangeText={setDetails}
        accessibilityLabel={od ? 'ବିବରଣୀ' : 'Incident details'}
        style={{ color: c.text, minHeight: 110, borderColor: c.textFaint, borderWidth: 1, borderRadius: 10, padding: 10, textAlignVertical: 'top' }} />
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ flex: 1, color: c.text }}>{label}</Text>
        <Switch accessibilityLabel={label} value={child} onValueChange={setChild} disabled={busy} />
      </View>
      <Button disabled={busy || !details.trim()} title={od ? 'ପଠାନ୍ତୁ' : 'Submit report'} onPress={send} />
    </>}
  </View>;
}

export function AdultAccess({ children }: React.PropsWithChildren) {
  const { colors: c } = useTheme();
  const od = useLanguage().lang === 'od';
  const navigation = useNavigation();
  const [state, setState] = useState('loading');
  useFocusEffect(useCallback(() => {
    let active = true;
    setState('loading');
    client.get('/portal/eligibility').then(({ data }) => {
      if (active) setState(data.status || 'error');
    }).catch(() => { if (active) setState('error'); });
    return () => { active = false; };
  }, []));
  async function check() {
    setState('loading');
    try {
      const response = state === 'unknown'
        ? await client.post('/portal/eligibility')
        : await client.get('/portal/eligibility');
      setState(response.data.status || 'error');
    } catch { setState('error'); }
  }
  if (state === 'approved') return <>{children}</>;
  const messages: Record<string, string> = {
    loading: od ? 'ଯାଞ୍ଚ ଚାଲିଛି…' : 'Checking eligibility…',
    pending: od ? 'ଆଡମିନ ଯାଞ୍ଚ ପାଇଁ ଅପେକ୍ଷା କରନ୍ତୁ' : 'Your request is awaiting administrator verification.',
    unknown: od ? 'ବୟସ ଯାଞ୍ଚ ପାଇଁ ଆପଣଙ୍କ ନାମ, ସଦସ୍ୟ ନମ୍ବର ଓ ଫୋନ ନମ୍ବର ଆଡମିନଙ୍କୁ ପଠାଯିବ।' : 'Request verification to share your name, membership number and phone number with an administrator for age review.',
    error: od ? 'ଯାଞ୍ଚ ହୋଇପାରିଲା ନାହିଁ' : 'Unable to check eligibility.'
  };
  return <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ padding: 28, paddingTop: 80, gap: 18 }}>
    <Text style={{ fontSize: 22, color: c.text }}>{od ? 'ବିବାହ ବିଭାଗ କେବଳ ୧୮+ ସଦସ୍ୟଙ୍କ ପାଇଁ' : 'Matrimony · Verified adults 18+ only'}</Text>
    <Text style={{ color: c.text }}>{messages[state] || (od ? 'ଅନୁମତି ନାହିଁ। ଆଡମିନଙ୍କୁ ଯୋଗାଯୋଗ କରନ୍ତୁ।' : 'Access unavailable. Contact your administrator for review.')}</Text>
    <Button disabled={state === 'loading'} title={state === 'unknown' ? (od ? 'ଯାଞ୍ଚ ଅନୁରୋଧ' : 'Request verification') : (od ? 'ପୁଣି ଯାଞ୍ଚ' : 'Check again')} onPress={check} />
    <Button title={od ? 'ଫେରନ୍ତୁ' : 'Go back'} onPress={() => navigation.goBack()} />
  </ScrollView>;
}
