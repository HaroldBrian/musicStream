import { firstValueFrom } from 'rxjs';
import { createSong } from '../../../testing/fixtures';
import { ListeningHistoryService } from './listening-history.service';

describe('ListeningHistoryService', () => {
  const ids = async (service: ListeningHistoryService) =>
    (await firstValueFrom(service.songs$)).map(song => song._id);

  beforeEach(() => localStorage.clear());

  it('classe du plus récent au plus ancien, sans doublon', async () => {
    const service = new ListeningHistoryService();
    ['a', 'b', 'a'].forEach(id => service.add(createSong(id)));

    expect(await ids(service)).toEqual(['a', 'b']);
    expect(await ids(new ListeningHistoryService())).toEqual(['a', 'b']);
  });

  it("s'efface", async () => {
    const service = new ListeningHistoryService();
    service.add(createSong('a'));
    service.clear();
    expect(await ids(service)).toEqual([]);
  });

  it('ignore un stockage illisible', async () => {
    localStorage.setItem('listeningHistory', '{oups');
    expect(await ids(new ListeningHistoryService())).toEqual([]);
  });
});
