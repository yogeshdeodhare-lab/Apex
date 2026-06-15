'use client'

import { useEffect, useState } from 'react'
import { Panel, KpiCard, mono } from '@/components/ui'

interface SettingsData {
  version: string; sprint: number; nodeEnv: string; dbType: string
  providers: Record<string, boolean>
  authEnabled: boolean
}

const INTEGRATIONS = [
  {
    id: 'anthropic', label: 'Anthropic Claude', envKey: 'ANTHROPIC_API_KEY', category: 'API Provider',
    icon: 'AC', color: '#2dd4bf',
    description: 'Claude Opus, Sonnet, Haiku — token billing with cache tracking',
    docs: 'console.anthropic.com → API Keys',
  },
  {
    id: 'openai', label: 'OpenAI', envKey: 'OPENAI_API_KEY', category: 'API Provider',
    icon: 'OA', color: '#34d399',
    description: 'GPT-4o, o1, GPT-4o-mini — token billing',
    docs: 'platform.openai.com → API Keys',
  },
  {
    id: 'google', label: 'Google Gemini', envKey: 'GOOGLE_API_KEY', category: 'API Provider',
    icon: 'GG', color: '#4ade80',
    description: 'Gemini 2.0, 1.5 Pro, Flash — token billing',
    docs: 'aistudio.google.com → API Keys',
  },
  {
    id: 'azure', label: 'Azure OpenAI', envKey: 'AZURE_OPENAI_API_KEY', category: 'API Provider',
    icon: 'AZ', color: '#818cf8',
    description: 'GPT-4o via Azure — token billing (13% premium over OpenAI direct)',
    docs: 'portal.azure.com → OpenAI resource',
  },
  {
    id: 'bedrock', label: 'AWS Bedrock', envKey: 'AWS_ACCESS_KEY_ID', category: 'API Provider',
    icon: 'AB', color: '#f472b6',
    description: 'Claude 3.5 Sonnet, Haiku via Bedrock — token billing',
    docs: 'console.aws.amazon.com → Bedrock',
  },
  {
    id: 'github', label: 'GitHub (Copilot)', envKey: 'GITHUB_TOKEN', category: 'Seat Provider',
    icon: 'GH', color: '#a3a3a3',
    description: 'GitHub Copilot seat sync — future: auto-import seat counts',
    docs: 'github.com → Settings → Developer Settings → Tokens',
  },
  {
    id: 'slackAlerts', label: 'Slack Alerts', envKey: 'SLACK_WEBHOOK_URL', category: 'Webhook',
    icon: 'SL', color: '#f59e0b',
    description: 'Incoming webhook — receives budget threshold and anomaly alerts',
    docs: 'api.slack.com/messaging/webhooks',
  },
  {
    id: 'webhookAlerts', label: 'HTTP Webhook', envKey: 'ALERT_WEBHOOK_URL', category: 'Webhook',
    icon: 'WH', color: '#60a5fa',
    description: 'Generic JSON POST — all alert types, compatible with any webhook receiver',
    docs: 'Set ALERT_WEBHOOK_URL to any HTTPS endpoint',
  },
]

const CATEGORIES = ['API Provider', 'Seat Provider', 'Webhook']

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`${mono} text-[9px] px-2 py-0.5 rounded-full font-semibold`}
      style={active
        ? { background: 'rgba(34,160,107,0.12)', color: '#22A06B', border: '1px solid rgba(34,160,107,0.25)' }
        : { background: 'rgba(133,183,235,0.06)', color: 'rgba(133,183,235,0.35)', border: '1px solid rgba(133,183,235,0.12)' }
      }
    >
      {active ? '● ACTIVE' : '○ NOT SET'}
    </span>
  )
}

export default function IntegrationsPage() {
  const [data, setData] = useState<SettingsData | null>(null)

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(setData)
  }, [])

  const providers  = data?.providers ?? {}
  const activeCount = Object.values(providers).filter(Boolean).length

  return (
    <div className="space-y-4 animate-slideUp">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KpiCard label="Active"        value={activeCount}          unit="connected" accent="#22A06B" />
        <KpiCard label="API Providers" value={INTEGRATIONS.filter(i => i.category === 'API Provider' && providers[i.id]).length} unit={`/ ${INTEGRATIONS.filter(i => i.category === 'API Provider').length}`} accent="#378ADD" />
        <KpiCard label="Webhooks"      value={INTEGRATIONS.filter(i => i.category === 'Webhook' && providers[i.id]).length}      unit={`/ ${INTEGRATIONS.filter(i => i.category === 'Webhook').length}`}      accent="#C98A20" />
        <KpiCard label="Auth"          value={data?.authEnabled ? 'ON' : 'Open'} accent={data?.authEnabled ? '#22A06B' : '#85B7EB'} />
      </div>

      {/* Integration cards by category */}
      {CATEGORIES.map(cat => {
        const items = INTEGRATIONS.filter(i => i.category === cat)
        return (
          <Panel key={cat} title={cat} badge={`${items.filter(i => providers[i.id]).length} / ${items.length} ACTIVE`}>
            <div className="space-y-2 mt-2">
              {items.map(item => {
                const active = providers[item.id] ?? false
                return (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 p-3 rounded-[11px] transition-all"
                    style={{
                      background: active ? `${item.color}08` : 'rgba(133,183,235,0.03)',
                      border: `1px solid ${active ? item.color + '22' : 'rgba(133,183,235,0.08)'}`,
                    }}
                  >
                    {/* Avatar */}
                    <div
                      className="w-9 h-9 rounded-[10px] flex items-center justify-center text-[11px] font-bold flex-shrink-0"
                      style={{
                        background: active ? `${item.color}20` : 'rgba(133,183,235,0.06)',
                        color: active ? item.color : 'rgba(133,183,235,0.30)',
                        border: `1px solid ${active ? item.color + '30' : 'rgba(133,183,235,0.10)'}`,
                      }}
                    >
                      {item.icon}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className="text-[12.5px] font-semibold" style={{ color: active ? '#EBF4FF' : 'rgba(235,244,255,0.45)' }}>
                          {item.label}
                        </span>
                        <StatusBadge active={active} />
                      </div>
                      <p className={`${mono} text-[9.5px]`} style={{ color: 'rgba(133,183,235,0.40)' }}>{item.description}</p>
                      {!active && (
                        <p className={`${mono} text-[9px] mt-1`} style={{ color: 'rgba(133,183,235,0.28)' }}>
                          Set <code style={{ color: 'rgba(133,183,235,0.50)' }}>{item.envKey}</code> in .env.local · {item.docs}
                        </p>
                      )}
                    </div>

                    {/* Env key chip */}
                    <code
                      className={`${mono} text-[8.5px] px-2 py-1 rounded-[6px] flex-shrink-0 hidden md:block`}
                      style={{ background: 'rgba(133,183,235,0.06)', color: 'rgba(133,183,235,0.40)' }}
                    >
                      {item.envKey}
                    </code>
                  </div>
                )
              })}
            </div>
          </Panel>
        )
      })}

      {/* How to configure */}
      <Panel title="How to Connect" sub="Copy .env.example to .env.local, then add your keys">
        <div className={`${mono} text-[10.5px] mt-3 space-y-1.5`} style={{ color: 'rgba(133,183,235,0.50)' }}>
          {[
            'cp .env.example .env.local',
            '# Edit .env.local — add the keys for providers you want to activate',
            'npm run dev           # restart dev server to pick up new env vars',
            'npm run db:setup      # re-run seed if switching database',
          ].map(line => (
            <div key={line}>
              <code
                className="block px-3 py-1.5 rounded-[7px]"
                style={{ background: line.startsWith('#') ? 'transparent' : 'rgba(55,138,221,0.07)', color: line.startsWith('#') ? 'rgba(133,183,235,0.30)' : '#85B7EB' }}
              >
                {line}
              </code>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  )
}
