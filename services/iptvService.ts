
import { Channel } from '../types';

const M3U_URL = 'https://iptv-org.github.io/iptv/index.m3u';

export async function fetchIPTVChannels(): Promise<Channel[]> {
  try {
    const response = await fetch(M3U_URL);
    if (!response.ok) throw new Error('Failed to fetch IPTV playlist');
    const text = await response.text();
    return parseM3U(text);
  } catch (error) {
    console.error('IPTV Fetch Error:', error);
    return [];
  }
}

function parseM3U(data: string): Channel[] {
  const channels: Channel[] = [];
  const lines = data.split('\n');
  let currentChannel: Partial<Channel> = {};

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line.startsWith('#EXTINF:')) {
      // Extract metadata using regex
      const nameMatch = line.match(/,(.*)$/);
      const logoMatch = line.match(/tvg-logo="(.*?)"/);
      const groupMatch = line.match(/group-title="(.*?)"/);
      const countryMatch = line.match(/tvg-country="(.*?)"/);
      const langMatch = line.match(/tvg-language="(.*?)"/);

      currentChannel = {
        name: nameMatch ? nameMatch[1].trim() : 'Unknown Channel',
        logo: logoMatch ? logoMatch[1] : `https://picsum.photos/seed/${Math.random()}/300/200`,
        group: groupMatch ? groupMatch[1] : 'General',
        country: countryMatch ? countryMatch[1] : 'Global',
        language: langMatch ? langMatch[1] : 'Unknown',
        id: Math.random().toString(36).substr(2, 9)
      };
    } else if (line.startsWith('http')) {
      if (currentChannel.name) {
        currentChannel.url = line;
        channels.push(currentChannel as Channel);
      }
      currentChannel = {};
    }
  }

  // Filter out duplicates and invalid entries
  return Array.from(new Map(channels.map(c => [c.url, c])).values())
    .filter(c => c.url && c.name);
}
