/* Change names, dates, places and wording here. Nothing else needs editing.
   whatsapp: a number such as '919800000000' adds a "Send on WhatsApp" button to replies. music: a file such as 'assets/song.mp3'; empty plays the wedding song written in `song`. */
const INVITE = {
  bride: {
    first: "Sahithi",
    last: "Reddy",
    parents: "Padmaja and Srinivas Reddy"
  },
  groom: {
    first: "Pranav",
    last: "Rao",
    parents: "Vasantha and Mohan Rao"
  },
  city: "Hyderabad",
  dateLine: "Sunday, 12 December 2027",
  wedding: "2027-12-12",
  message: "The curtain goes up on the longest story we will ever tell. Please take your seats.",
  replyBy: "Please reply by 20 November 2027",
  venue: {
    name: "Rani Darbar Hall",
    address: "Old palace road, Falaknuma, Hyderabad",
    note: "The hall is lit by candles only. Silk is welcome, long sleeves need care.",
    map: "Falaknuma, Hyderabad"
  },
  events: [
    {
      name: "Pellikuthuru",
      start: "2027-12-11T09:00:00",
      end: "2027-12-11T12:00:00",
      line: "Turmeric, flowers and the first happy tears"
    },
    {
      name: "Sangeet",
      start: "2027-12-11T19:00:00",
      end: "2027-12-11T23:30:00",
      line: "Songs, rivalry and midnight biryani"
    },
    {
      name: "Muhurtham",
      start: "2027-12-12T10:30:00",
      end: "2027-12-12T13:30:00",
      line: "Jeelakarra bellam, seven steps, one family"
    },
    {
      name: "Reception",
      start: "2027-12-12T19:00:00",
      end: "2027-12-12T23:00:00",
      line: "Dinner by candlelight in the great hall"
    }
  ],
  song: {
    bpm: 100,
    root: 277.18,
    lead: "nadaswaram+veena",
    drone: true,
    chords: [
      [0, 4, 7],
      [0, 4, 7],
      [5, 9, 12],
      [7, 11, 14]
    ],
    drums: [
      "D.T.D.TTD.T.TTT. z...z...z...z...",
      "DDT.DDT.DTDTTTTT z.z.z.z.z.z.z.z."
    ],
    tune: "0*.5 4*.5 7 7*.5 9*.5 7 | 12*1.5 11*.5 9 7 | 9*.5 11*.5 12 14*.5 12*.5 11 | 7*3 r | 7*.5 9*.5 11 12*2 | 14*.5 16*.5 14*.5 12*.5 11 9 | 7*.5 5*.5 4 5*.5 4*.5 2 | 0*3 r | 12 12*.5 14*.5 16*2 | 17*.5 16*.5 14 16*.5 14*.5 12 | 11*.5 12*.5 14 11 9 | 7*3 r | 4*.5 5*.5 7 9*.5 11*.5 12 | 14 12 11*.5 9*.5 7 | 9*.5 7*.5 5*.5 4*.5 2 7 | 0*4"
  },
  timezone: "+05:30",
  whatsapp: "",
  music: ""
};
