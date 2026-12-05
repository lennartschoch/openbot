import type { AvatarMood } from "@openbot/brand/bloub-avatar-motion";
import { Directory, File, Paths } from "expo-file-system";
import { supportLog, supportLogValue } from "@/features/support/model/support-log";
import {
  type AvatarFileAgent,
  agentAvatarFile,
  avatarFolderWritten,
  syncAvatarFolder,
} from "@/features/workspace/model/agent-avatar-file";

const ASSISTANT_PICTURE_FOLDER = "assistant-pictures";
const ASSISTANT_PICTURE_PIXELS = 160;

const ASSISTANT_MOODS = [
  "idle",
  "waiting",
  "working",
  "responded",
  "connecting",
  "failed",
] as const satisfies readonly AvatarMood[];

function assistantFolder(): Directory {
  return new Directory(Paths.cache, ASSISTANT_PICTURE_FOLDER);
}

function pictureName(agent: AvatarFileAgent, mood: AvatarMood): string {
  return agentAvatarFile(agent, ASSISTANT_PICTURE_PIXELS, mood).name;
}

export function assistantPicture(agent: AvatarFileAgent | undefined, mood: AvatarMood): string | null {
  if (!agent) return null;
  const file = new File(assistantFolder(), pictureName(agent, mood));
  return file.exists ? file.uri : null;
}

export function syncAssistantPictures(agents: readonly AvatarFileAgent[]): Promise<void> {
  const named = new Set(agents.flatMap((agent) => ASSISTANT_MOODS.map((mood) => pictureName(agent, mood))));
  try {
    const folder = assistantFolder();
    syncAvatarFolder(folder, named, agents, ASSISTANT_PICTURE_PIXELS, "Assistant avatar", ASSISTANT_MOODS);
    return avatarFolderWritten(folder);
  } catch (error) {
    supportLog.add("warn", "app", `Assistant pictures not synced: ${supportLogValue(error)}`);
    return Promise.resolve();
  }
}

export function resetAssistantPictures(): void {
  try {
    const folder = assistantFolder();
    if (folder.exists) folder.delete();
  } catch (error) {
    supportLog.add("warn", "app", `Assistant pictures not deleted: ${supportLogValue(error)}`);
  }
}
