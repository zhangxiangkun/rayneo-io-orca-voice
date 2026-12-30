import { appContext } from 'rapp'
import { GlassesOrcaScene } from './GlassesOrcaScene'
import { orcaStore } from './orcaStore'
import { PhoneOrcaScene } from './PhoneOrcaScene'

export async function main(_argv: string[]): Promise<void> {
  const glassesTask = appContext.runScene(GlassesOrcaScene, { on: 'glasses' })
  const phoneTask = appContext.runScene(PhoneOrcaScene, { on: 'phone' }).catch(() => {
    // Phone scene is declared "flexible"; keep glasses HUD running if phone UI is unavailable.
  })

  void orcaStore.init()

  await Promise.all([glassesTask, phoneTask])
}
