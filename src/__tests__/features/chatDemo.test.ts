import { getDemoReply } from '../../services/api/chatDemo';
import { ChatMessage } from '../../types';

it('answers prepared questions and explicitly limits unknown answers', async () => {
  expect(await getDemoReply('What is a black hole?', null, [])).toContain('event horizon');
  expect(await getDemoReply('What happened on Mars today?', null, [])).toContain('cannot answer');
});

it('uses supplied discovery content without claiming access to the full article', async () => {
  const context = {
    title: 'Mission', summary: 'A new spacecraft launched.', source: 'spaceflight-news' as const,
    publishedAt: '2026-01-01',
  };
  const answer = await getDemoReply('Summarize this', context, []);
  expect(answer).toContain(context.summary);
  expect(answer).toContain('not an analysis of the full article');
});

it('uses the preceding user question for a follow-up', async () => {
  const history: ChatMessage[] = [{
    id: '1', role: 'user', content: 'What is a black hole?', timestamp: '2026-01-01',
  }];
  expect(await getDemoReply('Tell me more', null, history)).toContain('event horizon');
  expect(await getDemoReply('How does a lunar eclipse happen?', null, history)).toContain('Earth passes');
});
