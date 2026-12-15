import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { useI18n } from '../i18n/context';
import { Button, Screen } from '../ui/components';
import { Text } from '../ui/Typography';
import { styles } from '../ui/theme';
import type { GateProps } from './StorageGate';
import { Turnstile } from './Turnstile.web';
import { publicProject } from './cloudConfig';
import {
  ChallengeRequired,
  type CloudOptions,
  modeKey,
  openCloud,
  SessionLost,
  type CloudInventory,
} from './cloudInventory';

type State = 'challenge' | 'loading' | 'choice' | 'local' | 'cloud' | 'failed' | 'lost';
export function StorageGate({ children }: GateProps) {
  const { t } = useI18n();
  const [state, setState] = useState<State>(() =>
    typeof location === 'undefined' || location.protocol !== 'https:' ? 'local' : 'loading',
  );
  const [project, setProject] = useState<CloudOptions | null>(null);
  const [store, setStore] = useState<CloudInventory>();
  const pending = useRef(false);
  async function connect(config: CloudOptions, token?: string) {
    if (pending.current) return;
    pending.current = true;
    setState('loading');
    try {
      localStorage.setItem(modeKey, 'cloud');
      setStore(await openCloud(config, token));
      setState('cloud');
    } catch (e) {
      setState(
        e instanceof ChallengeRequired ? 'challenge' : e instanceof SessionLost ? 'lost' : 'failed',
      );
    } finally {
      pending.current = false;
    }
  }
  useEffect(() => {
    // Development and the existing Mac server never need cloud configuration.
    if (location.protocol !== 'https:') return;
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    void (async () => {
      try {
        const mode = localStorage.getItem(modeKey);
        const res = await fetch('/api/config', {
          cache: 'no-store',
          redirect: 'error',
          signal: controller.signal,
        });
        if (!res.ok && res.status !== 404) throw new Error();
        const data = res.status === 404 ? null : await res.json();
        if (!active) return;
        if (data?.storage === 'cloud') {
          const base = publicProject(data.supabase?.url, data.supabase?.publishableKey);
          if (!base) throw new Error();
          const config: CloudOptions = {
            ...base,
            turnstileSiteKey: data.turnstileSiteKey,
            cloudRecognition: data.cloudRecognition === true,
          };
          setProject(config);
          if (mode === 'cloud') await connect(config);
          else setState(mode === 'local' ? 'local' : 'choice');
        } else if (mode === 'cloud') setState('failed');
        else setState('local');
      } catch {
        if (active) setState('failed');
      } finally {
        clearTimeout(timer);
      }
    })();
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);
  function local() {
    try {
      localStorage.setItem(modeKey, 'local');
    } catch {
      /* Existing local storage reports its own errors. */
    }
    setStore(undefined);
    setState('local');
  }
  function choose() {
    setStore(undefined);
    setState('choice');
  }
  if (state === 'loading') return <ActivityIndicator accessibilityLabel={t('재고 불러오는 중')} />;
  if (state === 'local') return <>{children(undefined, project ? choose : undefined)}</>;
  if (state === 'cloud' && store) return <>{children(store, choose)}</>;
  return (
    <Screen title={t('재고 저장 방식')}>
      {state === 'challenge' && project?.turnstileSiteKey ? (
        <Turnstile
          siteKey={project.turnstileSiteKey}
          submit={(token) => void connect(project, token)}
          fail={() => setState('failed')}
        />
      ) : state === 'choice' ? (
        <>
          <Text style={styles.text}>
            {t(
              '클라우드를 선택하면 이 브라우저에 익명 계정이 생성돼요. 확인한 재고만 Supabase에 저장하며 사진과 기존 기기 재고는 전송하지 않아요.',
            )}
          </Text>
          <Text style={styles.muted}>
            {t(
              '기기와 클라우드 재고는 별개예요. 브라우저 데이터를 지우면 익명 재고에 다시 접근하지 못할 수 있어요.',
            )}
          </Text>
          {project?.turnstileSiteKey && (
            <Text style={styles.muted}>
              {t('새 익명 계정 생성 시 Cloudflare Turnstile이 IP 및 브라우저 정보를 처리해요.')}
            </Text>
          )}
          <Button onPress={() => void connect(project!)}>{t('익명 클라우드 재고 사용')}</Button>
        </>
      ) : (
        <>
          <Text accessibilityRole="alert" style={styles.error}>
            {t(
              state === 'lost'
                ? '익명 세션을 확인할 수 없어요. 다른 계정으로 재고를 대체하지 않았어요.'
                : '클라우드에 연결하지 못했어요. 기존 재고를 덮어쓰지 않았어요.',
            )}
          </Text>
          <Button onPress={() => location.reload()}>{t('다시 시도')}</Button>
        </>
      )}
      <Button outline onPress={local}>
        {t('이 기기의 재고 사용')}
      </Button>
    </Screen>
  );
}
