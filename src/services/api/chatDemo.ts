import { ChatMessage, ChatState } from '../../types';

type ChatContext = NonNullable<ChatState['context']>;

export async function getDemoReply(
  message: string,
  context: ChatContext | null,
  history: ChatMessage[],
): Promise<string> {
  const question = message.trim().toLowerCase();
  if (!question) throw new Error('Enter a question before sending.');
  if (context) {
    const summary = context.summary.trim();
    return summary
      ? `Demo response based only on the supplied description of "${context.title}": ${summary}\n\nThis is the available description, not an analysis of the full article.`
      : `No description was supplied for "${context.title}", so this demo cannot answer from the discovery.`;
  }

  const previous = history.filter((entry) => entry.role === 'user').slice(-1)[0]?.content || '';
  const isFollowUp = /^(why|how|tell me more|what about)\b/.test(question);
  const mentionsTopic = /\b(black holes?|stars?|planets?|moon|lunar|eclipse)\b/.test(question);
  const topic = `${question} ${isFollowUp && !mentionsTopic ? previous.toLowerCase() : ''}`;
  if (/\b(black hole|black holes)\b/.test(topic)) {
    return 'A black hole is a region where gravity is so strong that light cannot escape once it crosses the event horizon.';
  }
  if (/\b(star|stars|planet|planets)\b/.test(topic)) {
    return 'Stars produce energy through nuclear fusion. Planets do not sustain fusion and orbit a star or stellar remnant.';
  }
  if (/\b(moon|lunar|eclipse)\b/.test(topic)) {
    return 'A lunar eclipse occurs when Earth passes between the Sun and the Moon, placing the Moon in Earth’s shadow.';
  }
  return 'This offline demo only has a few prepared astronomy explanations. It cannot answer that question or retrieve current information.';
}
