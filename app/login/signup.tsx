/**
 * Sign-up Screen
 *
 * Mirrors Flutter's SignupScreen / SignupScreenViewModel:
 *  - Fields: company name, full name, phone, email
 *  - POST /api/create-user on submit
 *  - Navigates to /login/signup-submitted on success
 */

import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { GSV } from '@/constants/Colors';
import { signUp } from '@/lib/api';

const BACK_PATH =
  'M360-240 120-480l240-240 56 56-144 144h568v80H272l144 144-56 56Z';

type FormField = 'companyName' | 'name' | 'phone' | 'mail';

type FormValues = Record<FormField, string>;
type FormErrors = Partial<Record<FormField, string>>;

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.companyName.trim()) errors.companyName = 'Virksomhedsnavn er påkrævet';
  if (!values.name.trim()) errors.name = 'Navn er påkrævet';
  const digits = values.phone.replace(/\D/g, '');
  if (digits.length !== 8) errors.phone = 'Indtast et gyldigt 8-cifret dansk nummer';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.mail.trim()))
    errors.mail = 'Indtast en gyldig e-mailadresse';
  return errors;
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
  keyboardType?: 'default' | 'phone-pad' | 'email-address';
  autoCapitalize?: 'none' | 'sentences' | 'words';
  returnKeyType?: 'next' | 'done';
  onSubmitEditing?: () => void;
  inputRef?: React.RefObject<TextInput | null>;
};

function Field({
  label,
  value,
  onChange,
  error,
  placeholder,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  returnKeyType = 'next',
  onSubmitEditing,
  inputRef,
}: FieldProps) {
  return (
    <View style={field.wrapper}>
      <Text style={field.label}>{label}</Text>
      <TextInput
        ref={inputRef}
        style={[field.input, error ? field.inputError : null]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={GSV.concrete500}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        autoCorrect={false}
      />
      {error && <Text style={field.error}>{error}</Text>}
    </View>
  );
}

const field = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: GSV.darkJungleGreen, marginBottom: 6 },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: GSV.inputBorderGrey,
    borderRadius: 4,
    paddingHorizontal: 14,
    fontSize: 15,
    color: GSV.darkJungleGreen,
    backgroundColor: GSV.white,
  },
  inputError: { borderColor: GSV.redError },
  error: { marginTop: 4, fontSize: 12, color: GSV.redError },
});

export default function SignUpScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [values, setValues] = useState<FormValues>({
    companyName: '',
    name: '',
    phone: '',
    mail: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const nameRef = React.useRef<TextInput>(null);
  const phoneRef = React.useRef<TextInput>(null);
  const mailRef = React.useRef<TextInput>(null);
  const companyRef = React.useRef<TextInput>(null);

  function set(field: FormField) {
    return (v: string) => {
      setValues((prev) => ({ ...prev, [field]: v }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
      setServerError(null);
    };
  }

  async function handleSubmit() {
    const errs = validate(values);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    setServerError(null);

    const result = await signUp({
      companyName: values.companyName.trim(),
      name: values.name.trim(),
      phone: `+45${values.phone.replace(/\D/g, '')}`,
      mail: values.mail.trim(),
    });

    setLoading(false);

    if (!result.success) {
      setServerError('Noget gik galt. Prøv igen eller kontakt GSV.');
      return;
    }

    router.push('/login/signup-submitted');
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Back */}
        <Pressable style={styles.backButton} onPress={() => router.back()} hitSlop={12}>
          <Svg width={24} height={24} viewBox="0 -960 960 960">
            <Path d={BACK_PATH} fill={GSV.darkJungleGreen} />
          </Svg>
        </Pressable>

        {/* Grey info header */}
        <View style={styles.infoBox}>
          <Text style={styles.infoBoxTitle}>Indtast oplysninger</Text>
          <Text style={styles.infoBoxSub}>
            Udfyld dine informationer for at oprette login.
          </Text>
        </View>

        <View style={styles.form}>
          <Field
            label="Navn"
            placeholder="Indtast navn"
            value={values.name}
            onChange={set('name')}
            error={errors.name}
            autoCapitalize="words"
            onSubmitEditing={() => phoneRef.current?.focus()}
          />
          <Field
            label="Telefonnummer"
            placeholder="Indtast telefonnummer"
            value={values.phone}
            onChange={set('phone')}
            error={errors.phone}
            keyboardType="phone-pad"
            autoCapitalize="none"
            inputRef={phoneRef}
            onSubmitEditing={() => mailRef.current?.focus()}
          />
          <Field
            label="Email"
            placeholder="Indtast email"
            value={values.mail}
            onChange={set('mail')}
            error={errors.mail}
            keyboardType="email-address"
            autoCapitalize="none"
            inputRef={mailRef}
            onSubmitEditing={() => companyRef.current?.focus()}
          />
          <Field
            label="Firmanavn"
            placeholder="Indtast firmanavn"
            value={values.companyName}
            onChange={set('companyName')}
            error={errors.companyName}
            autoCapitalize="words"
            returnKeyType="done"
            inputRef={companyRef}
            onSubmitEditing={handleSubmit}
          />
        </View>

        {serverError && (
          <Text style={styles.serverError}>{serverError}</Text>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.primaryButtonPressed,
          ]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={GSV.darkJungleGreen} />
          ) : (
            <Text style={styles.primaryButtonText}>Opret mig</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: GSV.white,
    paddingHorizontal: 24,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 16,
    padding: 4,
  },
  infoBox: {
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    padding: 16,
    marginBottom: 24,
  },
  infoBoxTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: GSV.darkJungleGreen,
    marginBottom: 4,
  },
  infoBoxSub: {
    fontSize: 13,
    color: GSV.concrete500,
    lineHeight: 18,
  },
  form: {},
  serverError: {
    fontSize: 13,
    color: GSV.redError,
    marginBottom: 12,
    textAlign: 'center',
  },
  primaryButton: {
    backgroundColor: GSV.yellow,
    borderRadius: 4,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  primaryButtonPressed: {
    backgroundColor: GSV.yellowDark,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: GSV.darkJungleGreen,
  },
});
