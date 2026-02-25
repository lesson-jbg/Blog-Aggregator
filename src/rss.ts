import { XMLParser } from "fast-xml-parser";

export type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

export type RSSFeed = {
  title: string;
  link: string;
  description: string;
  items: RSSItem[];
};
type RawRSSItem = {
  title?: string;
  link?: string;
  description?: string;
  pubDate?: string;
};
export async function fetchFeed(feedURL: string):Promise<RSSFeed>{
    const respone=await fetch(feedURL,{
headers:{
'User-Agent':'gator'
}
    })
    if(!respone.ok){
        throw new Error(`Failed to fetch feed :${respone.status}`)
    }
    const xmlText=await respone.text();
    const parse= new XMLParser();
    const parsedText= parse.parse(xmlText);

    const channel =parsedText?.rss?.channel;
    if(!channel){
        throw new Error('invaild rss feed :missing channel');
}
  const { title, link, description } = channel;
  if(!title|| !link ||!description ){
    throw new Error('invaild rss feed :missing metadata');

  }
  let items : RSSItem[]=[];
  if(channel.item){
const rawItems: RawRSSItem[] = Array.isArray(channel.item)
  ? channel.item
  : [channel.item];
    items = rawItems
      .map((item: RawRSSItem): RSSItem | null => {
        const { title, link, description, pubDate } = item;

        if (!title || !link || !description || !pubDate) {
          return null; 
        }

        return {
          title,
          link,
          description,
          pubDate,
        };
      })
      .filter((item): item is RSSItem => item !== null);
    }
return {
  title,
  link,
  description,
  items,
};

}