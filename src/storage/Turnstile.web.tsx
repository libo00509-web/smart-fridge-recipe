import { useEffect, useRef } from 'react';
import { useI18n } from '../i18n/context';
import { Text } from '../ui/Typography';
import { styles } from '../ui/theme';

type Widget = {
  render: (target: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
export function Turnstile({
  siteKey,
  submit,
  fail,
}: {
  siteKey: string;
  submit: (token: string) => void;
  fail: () => void;
}) {
  const node = useRef<HTMLDivElement>(null);
  const { t, locale } = useI18n();
  useEffect(() => {
    let active = true;
    let id: string | undefined;
    const api = () => (window as Window & { turnstile?: Widget }).turnstile;
    const finish = (token?: string) => {
      if (!active) return;
      active = false;
      if (token) submit(token);
      else fail();
    };
    const error = () => finish();
    const timeout = setTimeout(error, 120000);
    function render() {
      if (!active) return;
      try {
        const widget = api();
        if (!widget || !node.current) return error();
        id = widget.render(node.current, {
          sitekey: siteKey,
          size: 'compact',
          language: locale === 'ko' ? 'ko' : 'zh-cn',
          callback: finish,
          'expired-callback': error,
          'error-callback': error,
          'timeout-callback': error,
        });
      } catch {
        error();
      }
    }
    let script: HTMLScriptElement | undefined;
    if (api()) render();
    else {
      script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onload = render;
      script.onerror = error;
      document.head.appendChild(script);
    }
    return () => {
      active = false;
      clearTimeout(timeout);
      script?.remove();
      if (id !== undefined) api()?.remove(id);
    };
  }, [siteKey, locale, submit, fail]);
  return (
    <>
      <Text style={styles.text}>
        {t(
          '익명 계정을 만들려면 Cloudflare 보안 확인을 완료해 주세요. 실패하면 새로고침하거나 기기 저장을 선택하세요.',
        )}
      </Text>
      <div ref={node} />
    </>
  );
}
