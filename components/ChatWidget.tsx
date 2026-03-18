'use client'

import Script from 'next/script'
import { useEffect } from 'react'

export function ChatWidget() {
  useEffect(() => {
    // Add event listener for message events from the chat widget
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== 'https://cometa.wiserchannel.com.br') return
      // Handle verify message if needed as per original script
    }

    if (typeof window !== 'undefined') {
        window.addEventListener('message', handleMessage, false)
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('message', handleMessage)
      }
    }
  }, [])

  return (
    <>
      <Script
        id="wiser-webchat"
        strategy="lazyOnload"
        dangerouslySetInnerHTML={{
          __html: `
            (function(s, z, c, h, a, t) {
              s.webchat = s.webchat || function() {
                (s.webchat.q = s.webchat.q || []).push(arguments);
              };
              t = z.createElement(c);
              a = z.getElementsByTagName(c)[0];
              t.async = 1;
              t.src = 'https://cometa.wiserchannel.com.br/webchat/v2/webchat.js';
              a.parentNode.insertBefore(t, a);
              s.webchat('cid', '649346a783ce2a0018e42b8c');
              s.webchat('host', h);
              s.webchat('position', { bottom: '20px', right: '20px' });
            })(window, document, 'script', 'https://cometa.wiserchannel.com.br');
          `,
        }}
      />
    </>
  )
}
