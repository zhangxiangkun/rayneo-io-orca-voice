import {
  Button,
  Card,
  Column,
  Dimension,
  LazyColumn,
  Page,
  Row,
  Scroll,
  Section,
  Space,
  Text,
  TextField,
  UIScene,
  phoneShell,
  state,
  type DesignTokenOverrides,
  type Size,
  type UI,
} from 'rapp'
import { targetKindBadge, type OrcaTarget } from './orcaClient'
import { orcaStore, type OrcaCommandLogItem } from './orcaStore'

const colors = {
  background: 0x000000,
  surface: 0x161c1a,
  card: 0x1c2421,
  text: 0xf2fff8,
  muted: 0x9ab0a7,
  accent: 0x02c28d,
}

function formatTargetSubtitle(target: OrcaTarget): string {
  const ws = target.workspace ? ` · ${target.workspace}` : ''
  return `${targetKindBadge(target.kind)} · ${target.state}${ws}`
}

function formatLogSubtitle(item: OrcaCommandLogItem): string {
  const preview = item.replyText.replace(/\s+/g, ' ').slice(0, 64)
  return `${item.timeText} · ${item.targetLabel} · ${item.statusText} · ${preview}`
}

export class PhoneOrcaScene extends UIScene {
  private readonly width = state(360)
  private readonly height = state(720)
  private readonly contentWidth = state(328)
  private readonly navBtnWidth = state(104)
  private readonly halfBtnWidth = state(148)
  private readonly thirdBtnWidth = state(94)
  private readonly cancelBtnWidth = state(96)
  private readonly voiceStopBtnWidth = state(196)
  private readonly listTextWidth = state(224)
  private readonly tabBodyHeight = state(600)
  private readonly fullListHeight = state(460)

  private readonly activeTabIndex = state(0)
  private offBack: (() => void) | undefined

  protected override designToken(): DesignTokenOverrides {
    return {
      colors: {
        primaryColor: 0x02a97b,
        focusColor: 0x02c28d,
      },
    }
  }

  protected override onCreate(): void {
    super.onCreate()
    void phoneShell.setPage('Orca 语音指挥 · 指令台', false)
    this.offBack = phoneShell.onBack(() => {
      if (this.activeTabIndex.get() !== 0) {
        this.selectTab(0)
      }
    })
    this.container.registerSceneCleanup(() => {
      this.offBack?.()
      this.offBack = undefined
    })
  }

  protected override onResize(size: Size): void {
    super.onResize(size)
    this.width.set(size.width)
    this.height.set(size.height)
    const cw = Math.max(260, size.width - 36)
    this.contentWidth.set(cw)
    this.navBtnWidth.set(Math.floor((cw - 16) / 3))
    this.halfBtnWidth.set(Math.floor((cw - 44) / 2))
    this.thirdBtnWidth.set(Math.floor((cw - 52) / 3))
    this.cancelBtnWidth.set(Math.max(80, Math.floor((cw - 44) * 0.3)))
    this.voiceStopBtnWidth.set(Math.max(120, cw - 44 - this.cancelBtnWidth.get()))
    this.listTextWidth.set(Math.max(140, cw - 112))
    const bodyH = Math.max(360, size.height - 84)
    this.tabBodyHeight.set(bodyH)
    this.fullListHeight.set(Math.max(220, bodyH - 120))
  }

  private selectTab(index: number): void {
    this.activeTabIndex.set(index)
    const titles = [
      'Orca 语音指挥 · 指令台',
      'Orca 语音指挥 · 目标列表',
      'Orca 语音指挥 · 连接与设置',
    ]
    void phoneShell.setPage(titles[index] ?? 'Orca 语音指挥', index !== 0)
  }

  protected override buildContent(): UI {
    return Page({ width: this.width, height: this.height }, [
      Column({}, [
        Row({ align: 'center' }, [
          this.activeTabIndex.get() === 0
            ? Button({ label: '语音指挥' })
                .design({ kind: 'primary' })
                .style({ width: this.navBtnWidth, height: 38, borderRadius: 10, fontSize: 13 })
                .onClick(() => this.selectTab(0))
            : Button({ label: '语音指挥' })
                .design({ kind: 'secondary' })
                .style({ width: this.navBtnWidth, height: 38, borderRadius: 10, fontSize: 13 })
                .onClick(() => this.selectTab(0)),
          Space(8),
          this.activeTabIndex.get() === 1
            ? Button({ label: '目标' })
                .design({ kind: 'primary' })
                .style({ width: this.navBtnWidth, height: 38, borderRadius: 10, fontSize: 13 })
                .onClick(() => this.selectTab(1))
            : Button({ label: '目标' })
                .design({ kind: 'secondary' })
                .style({ width: this.navBtnWidth, height: 38, borderRadius: 10, fontSize: 13 })
                .onClick(() => this.selectTab(1)),
          Space(8),
          this.activeTabIndex.get() === 2
            ? Button({ label: '连接' })
                .design({ kind: 'primary' })
                .style({ width: this.navBtnWidth, height: 38, borderRadius: 10, fontSize: 13 })
                .onClick(() => this.selectTab(2))
            : Button({ label: '连接' })
                .design({ kind: 'secondary' })
                .style({ width: this.navBtnWidth, height: 38, borderRadius: 10, fontSize: 13 })
                .onClick(() => this.selectTab(2)),
        ]).style({
          width: this.contentWidth,
          height: 42,
        }),
        Space(10),

        this.activeTabIndex.get() === 0
          ? this.VoiceTab()
          : this.activeTabIndex.get() === 1
            ? this.TargetsTab()
            : this.ConnectTab(),
      ]).style({
        width: Dimension.percent(1.0),
        height: Dimension.percent(1.0),
        padding: 16,
        background: colors.background,
      }),
    ]).design({})
  }

  private VoiceTab(): UI {
    return Scroll({ axis: 'vertical' }, [
      Column({}, [
        Card({ width: this.contentWidth, padding: 14, backgroundColor: colors.card }, [
          Row({ align: 'center' }, [
            Column({}, [
              Text({ str: orcaStore.selectedTargetLabel, maxLines: 1 }).style({
                width: this.listTextWidth,
                height: 22,
                fontSize: 15,
                textColor: colors.text,
              }),
              Space(2),
              Text({ str: orcaStore.selectedTargetMeta, maxLines: 1 }).style({
                width: this.listTextWidth,
                height: 18,
                fontSize: 12,
                textColor: colors.accent,
              }),
            ]),
            Space(8),
            orcaStore.connected.get()
              ? Button({ label: '切换' })
                  .design({ kind: 'secondary' })
                  .style({ width: 68, height: 36, borderRadius: 8, fontSize: 12 })
                  .onClick(() => orcaStore.cycleTarget(1))
              : Button({ label: '去连接' })
                  .design({ kind: 'primary' })
                  .style({ width: 68, height: 36, borderRadius: 8, fontSize: 12 })
                  .onClick(() => this.selectTab(2)),
          ]),
          Space(8),
          Text({ str: orcaStore.statusText, maxLines: 2 }).style({
            width: Dimension.percent(1.0),
            fontSize: 12,
            textColor: colors.muted,
          }),
        ]).design({}),
        Space(12),

        Section('语音 / 文字下发命令'),
        Space(6),
        Card({ width: this.contentWidth, padding: 14, backgroundColor: colors.card }, [
          Row({ align: 'center' }, [
            Button({ label: orcaStore.voiceSourceLabel })
              .design({ kind: 'secondary' })
              .style({ width: this.thirdBtnWidth, height: 36, borderRadius: 8, fontSize: 11 })
              .onClick(() => orcaStore.cycleVoiceSource()),
            Space(8),
            Button({ label: orcaStore.voiceLanguageLabel })
              .design({ kind: 'secondary' })
              .style({ width: this.thirdBtnWidth, height: 36, borderRadius: 8, fontSize: 11 })
              .onClick(() => orcaStore.toggleVoiceLanguage()),
            Space(8),
            orcaStore.autoSendVoice.get()
              ? Button({ label: orcaStore.autoSendLabel })
                  .design({ kind: 'primary' })
                  .style({ width: this.thirdBtnWidth, height: 36, borderRadius: 8, fontSize: 11 })
                  .onClick(() => orcaStore.toggleAutoSendVoice())
              : Button({ label: orcaStore.autoSendLabel })
                  .design({ kind: 'secondary' })
                  .style({ width: this.thirdBtnWidth, height: 36, borderRadius: 8, fontSize: 11 })
                  .onClick(() => orcaStore.toggleAutoSendVoice()),
          ]),
          Space(10),
          orcaStore.isRecording.get()
            ? Row({ align: 'center' }, [
                Button({ label: orcaStore.phoneVoiceBtnLabel })
                  .design({ kind: 'primary' })
                  .style({ width: this.voiceStopBtnWidth, height: 48, borderRadius: 10, fontSize: 14 })
                  .onClick(() => {
                    void orcaStore.finishVoiceCommand()
                  }),
                Space(8),
                Button({ label: '取消' })
                  .design({ kind: 'secondary' })
                  .style({ width: this.cancelBtnWidth, height: 48, borderRadius: 10, fontSize: 14 })
                  .onClick(() => {
                    void orcaStore.cancelVoiceCommand()
                  }),
              ])
            : Button({ label: orcaStore.phoneVoiceBtnLabel })
                .design({ kind: 'primary' })
                .style({ width: Dimension.percent(1.0), height: 48, borderRadius: 10, fontSize: 14 })
                .onClick(() => {
                  void orcaStore.toggleVoiceCommand()
                }),
          Space(10),
          TextField({
            bind: orcaStore.commandDraft,
            placeholder: '语音识别内容会自动填到这里，也可直接打字发送...',
          })
            .design({})
            .style({ width: Dimension.percent(1.0), height: 44, fontSize: 13 }),
          Space(8),
          Row({ align: 'center' }, [
            Button({ label: '发送命令' })
              .design({ kind: 'primary' })
              .style({ width: this.thirdBtnWidth, height: 40, borderRadius: 10, fontSize: 13 })
              .onClick(() => {
                void orcaStore.sendDraftCommand(false)
              }),
            Space(8),
            Button({ label: '插话(--now)' })
              .design({ kind: 'secondary' })
              .style({ width: this.thirdBtnWidth, height: 40, borderRadius: 10, fontSize: 12 })
              .onClick(() => {
                void orcaStore.sendDraftCommand(true)
              }),
            Space(8),
            Button({ label: '拉最新回复' })
              .design({ kind: 'secondary' })
              .style({ width: this.thirdBtnWidth, height: 40, borderRadius: 10, fontSize: 12 })
              .onClick(() => {
                void orcaStore.pullLatestReply()
              }),
          ]),
        ]).design({}),
        Space(12),

        Section('最近指令与 Agent 回复'),
        Space(6),
        LazyColumn<OrcaCommandLogItem>({
          data: orcaStore.commandLogs,
          key: item => item.id,
          space: 6,
          estimatedItemSize: 72,
          item: logItem =>
            Card({ width: this.contentWidth, padding: 11, backgroundColor: colors.surface }, [
              Row({ align: 'center' }, [
                Column({}, [
                  Text({ str: logItem.commandText, maxLines: 1 }).style({
                    width: this.listTextWidth,
                    height: 22,
                    fontSize: 14,
                    textColor: colors.text,
                  }),
                  Space(3),
                  Text({ str: formatLogSubtitle(logItem), maxLines: 2 }).style({
                    width: this.listTextWidth,
                    height: 30,
                    fontSize: 11,
                    textColor: colors.muted,
                  }),
                ]),
                Space(8),
                Button({ label: '投眼镜' })
                  .design({ kind: 'secondary' })
                  .style({ width: 68, height: 36, borderRadius: 8, fontSize: 12 })
                  .onClick(() => orcaStore.showLogOnGlasses(logItem)),
              ]),
            ]).design({}),
        }).style({
          width: this.contentWidth,
          height: 240,
        }),
        Space(16),
      ]),
    ]).style({
      width: this.contentWidth,
      height: this.tabBodyHeight,
    })
  }

  private TargetsTab(): UI {
    return Column({}, [
      Row({ align: 'center' }, [
        Text({ str: orcaStore.hostSummary, maxLines: 1 }).style({
          width: this.listTextWidth,
          height: 24,
          fontSize: 13,
          textColor: colors.accent,
        }),
        Space(8),
        Button({ label: '刷新' })
          .design({ kind: 'primary' })
          .style({ width: 72, height: 36, borderRadius: 8, fontSize: 13 })
          .onClick(() => {
            void orcaStore.refreshTargets()
          }),
      ]).style({
        width: this.contentWidth,
        height: 40,
      }),
      Space(8),
      LazyColumn<OrcaTarget>({
        data: orcaStore.targets,
        key: item => item.id,
        space: 8,
        estimatedItemSize: 68,
        item: target =>
          Card({ width: this.contentWidth, padding: 12, backgroundColor: colors.surface }, [
            Row({ align: 'center' }, [
              Column({}, [
                Text({ str: target.label, maxLines: 1 }).style({
                  width: this.listTextWidth,
                  height: 22,
                  fontSize: 14,
                  textColor: colors.text,
                }),
                Space(3),
                Text({ str: formatTargetSubtitle(target), maxLines: 1 }).style({
                  width: this.listTextWidth,
                  height: 18,
                  fontSize: 12,
                  textColor: colors.muted,
                }),
              ]),
              Space(8),
              orcaStore.selectedTargetId.get() === target.id
                ? Button({ label: '当前' })
                    .design({ kind: 'primary' })
                    .style({ width: 68, height: 36, borderRadius: 8, fontSize: 13 })
                    .onClick(() => {
                      orcaStore.selectTarget(target)
                      this.selectTab(0)
                    })
                : Button({ label: '选择' })
                    .design({ kind: 'secondary' })
                    .style({ width: 68, height: 36, borderRadius: 8, fontSize: 13 })
                    .onClick(() => {
                      orcaStore.selectTarget(target)
                      this.selectTab(0)
                    }),
            ]),
          ]).design({}),
      }).style({
        width: this.contentWidth,
        height: this.fullListHeight,
      }),
    ]).style({
      width: this.contentWidth,
      height: this.tabBodyHeight,
    })
  }

  private ConnectTab(): UI {
    return Scroll({ axis: 'vertical' }, [
      Column({}, [
        Section('连接电脑 Orca（WSS 加密配对）'),
        Space(6),
        Card({ width: this.contentWidth, padding: 14, backgroundColor: colors.card }, [
          Text({
            str: '在运行 Orca 的电脑终端执行 python3 tools/orca_bridge.py，扫描终端二维码或粘贴 wss:// 配对码直连（支持局域网与 Tailscale）：',
          }).style({
            width: Dimension.percent(1.0),
            fontSize: 12,
            textColor: colors.muted,
          }),
          Space(8),
          TextField({
            bind: orcaStore.pairingCode,
            placeholder: 'wss://<电脑IP>:8444/orca#<64位指纹>',
          })
            .design({})
            .style({ width: Dimension.percent(1.0), height: 42, fontSize: 12 }),
          Space(8),
          Row({ align: 'center' }, [
            Button({ label: '粘贴并连接' })
              .design({ kind: 'primary' })
              .style({ width: this.halfBtnWidth, height: 42, borderRadius: 10, fontSize: 13 })
              .onClick(() => {
                void orcaStore.pasteAndConnect()
              }),
            Space(8),
            Button({ label: '扫码配对' })
              .design({ kind: 'secondary' })
              .style({ width: this.halfBtnWidth, height: 42, borderRadius: 10, fontSize: 13 })
              .onClick(() => {
                void orcaStore.scanAndConnect()
              }),
          ]),
          Space(8),
          Row({ align: 'center' }, [
            Button({ label: '重连 / 刷新' })
              .design({ kind: 'secondary' })
              .style({ width: this.halfBtnWidth, height: 38, borderRadius: 10, fontSize: 13 })
              .onClick(() => {
                if (orcaStore.connected.get()) {
                  void orcaStore.refreshTargets()
                } else {
                  void orcaStore.connectAndRefresh()
                }
              }),
            Space(8),
            Button({ label: '断开连接' })
              .design({ kind: 'secondary' })
              .style({ width: this.halfBtnWidth, height: 38, borderRadius: 10, fontSize: 13 })
              .onClick(() => {
                void orcaStore.disconnect()
              }),
          ]),
          Space(8),
          Text({ str: orcaStore.hostSummary, maxLines: 1 }).style({
            width: Dimension.percent(1.0),
            fontSize: 12,
            textColor: colors.accent,
          }),
          Space(4),
          Text({ str: orcaStore.statusText, maxLines: 3 }).style({
            width: Dimension.percent(1.0),
            fontSize: 12,
            textColor: colors.muted,
          }),
        ]).design({}),
        Space(12),

        Section('眼镜 HUD 字体大小'),
        Space(6),
        Card({ width: this.contentWidth, padding: 14, backgroundColor: colors.card }, [
          Row({ align: 'center' }, [
            orcaStore.hudFontPreset.get() === 'small'
              ? Button({ label: '小字 (15px)' })
                  .design({ kind: 'primary' })
                  .style({ width: this.thirdBtnWidth, height: 40, borderRadius: 10, fontSize: 12 })
                  .onClick(() => orcaStore.setHudFontPreset('small'))
              : Button({ label: '小字 (15px)' })
                  .design({ kind: 'secondary' })
                  .style({ width: this.thirdBtnWidth, height: 40, borderRadius: 10, fontSize: 12 })
                  .onClick(() => orcaStore.setHudFontPreset('small')),
            Space(8),
            orcaStore.hudFontPreset.get() === 'medium'
              ? Button({ label: '中字 (18px)' })
                  .design({ kind: 'primary' })
                  .style({ width: this.thirdBtnWidth, height: 40, borderRadius: 10, fontSize: 12 })
                  .onClick(() => orcaStore.setHudFontPreset('medium'))
              : Button({ label: '中字 (18px)' })
                  .design({ kind: 'secondary' })
                  .style({ width: this.thirdBtnWidth, height: 40, borderRadius: 10, fontSize: 12 })
                  .onClick(() => orcaStore.setHudFontPreset('medium')),
            Space(8),
            orcaStore.hudFontPreset.get() === 'large'
              ? Button({ label: '大字 (22px)' })
                  .design({ kind: 'primary' })
                  .style({ width: this.thirdBtnWidth, height: 40, borderRadius: 10, fontSize: 12 })
                  .onClick(() => orcaStore.setHudFontPreset('large'))
              : Button({ label: '大字 (22px)' })
                  .design({ kind: 'secondary' })
                  .style({ width: this.thirdBtnWidth, height: 40, borderRadius: 10, fontSize: 12 })
                  .onClick(() => orcaStore.setHudFontPreset('large')),
          ]),
        ]).design({}),
        Space(16),
      ]),
    ]).style({
      width: this.contentWidth,
      height: this.tabBodyHeight,
    })
  }
}
