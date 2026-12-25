export type Lang = 'en' | 'bn';

export interface BilingualText {
  en: string;
  bn: string;
}

export function pickLang(lang: Lang, text: BilingualText): string {
  return lang === 'bn' ? text.bn : text.en;
}

export const COMMON_STRINGS = {
  brandName: { en: 'VoteBox', bn: 'VoteBox' },
  createRoom: { en: 'Create Room', bn: 'রুম তৈরি' },
  createVotingRoom: { en: 'Create Voting Room', bn: 'ভোটিং রুম তৈরি করুন' },
  joinWithCode: { en: 'Join with Code / PIN', bn: 'কোড / পিন দিয়ে যোগ দিন' },
  endToEndSecretBallot: { en: 'End-to-End Secret Ballot', bn: 'সম্পূর্ণ গোপন ব্যালট' },
  heroTitle: {
    en: 'Free Anonymous Online Voting — Secret Ballot, Zero Sign-Up.',
    bn: 'ফ্রি গোপন অনলাইন ভোটিং — সিক্রেট ব্যালট, কোনো সাইন-আপ ছাড়াই।',
  },
  heroSubtitle: {
    en: 'Secret Ballot Architecture — voter names and vote choices are stored in separate databases with no link between them.',
    bn: 'সিক্রেট ব্যালট আর্কিটেকচার — ভোটারের নাম এবং ভোটের পছন্দ আলাদা ডাটাবেজে সংরক্ষিত থাকে, দুটির মধ্যে কোনো সংযোগ নেই।',
  },
  howItWorks: { en: 'How Secret Ballot Works', bn: 'সিক্রেট ব্যালট যেভাবে কাজ করে' },
  quickStartTemplates: { en: 'Quick-Start Templates', bn: 'দ্রুত শুরু টেমপ্লেট' },
  builtForHighTrust: { en: 'Built for High-Trust Decisions', bn: 'নির্ভরযোগ্য সিদ্ধান্তের জন্য তৈরি' },
  howVoteBoxCompares: { en: 'How VoteBox Compares', bn: 'VoteBox-এর তুলনা' },
  faqTitle: { en: 'Frequently Asked Questions', bn: 'সচরাচর জিজ্ঞাসিত প্রশ্ন' },
  publishVotingRoom: { en: 'Publish Voting Room', bn: 'ভোটিং রুম প্রকাশ করুন' },
  votingRoomIsLive: { en: 'Voting Room is Live', bn: 'ভোটিং রুম চালু হয়েছে' },
  strictlyAnonymous: { en: 'Your vote choice is strictly anonymous', bn: 'আপনার ভোট সম্পূর্ণ গোপন থাকবে' },
  roomAccessPin: { en: 'Room Access PIN', bn: 'রুম অ্যাক্সেস পিন' },
  yourFullName: { en: 'Your Full Name (Required by Creator)', bn: 'আপনার পূর্ণ নাম (আবশ্যক)' },
  enterVotingRoom: { en: 'Enter Voting Room', bn: 'ভোটিং রুমে প্রবেশ করুন' },
  identityNeverLinked: {
    en: 'Your identity is never linked to your choice.',
    bn: 'আপনার পরিচয় কখনোই আপনার পছন্দের সাথে যুক্ত করা হয় না।',
  },
  submitAnonymousVote: { en: 'Submit Anonymous Vote', bn: 'গোপন ভোট জমা দিন' },
  voteCounted: {
    en: 'Your vote has been counted anonymously.',
    bn: 'আপনার ভোট গোপনীয়তার সাথে গৃহীত হয়েছে।',
  },
  liveResults: { en: 'Live Results', bn: 'লাইভ ফলাফল' },
  whoVoted: { en: 'Who Voted', bn: 'কারা ভোট দিয়েছে' },
  adminControl: { en: 'Admin Control', bn: 'অ্যাডমিন কন্ট্রোল' },
} as const;
