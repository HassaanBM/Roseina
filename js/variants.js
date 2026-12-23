/* Colour and box options for the products that have them, captured from roseina.com on 10 Dec 2026.
   Keyed by product handle. o: option names with their values (in the order the store shows them).
   v: variants as [variant id, price, option 1, option 2, option 3, in stock (1/0), photo file name].
   A photo starting with img/ is a file in this project. A null variant id means the colour is not in the store yet: the
   quick view offers "Order this design" (the custom-order flow) instead of Add to bag. Put the real id here once it exists. */
window.ROSEINA_VARIANTS = {
  "rose-stone-centrepiece": {
    o: [
      [
        "Color",
        [
          "C-01 Pink Rose Stone",
          "C-02 Mixed Rose Stone",
          "C-03 Blush Rose Stone",
          "C-04 Red Rose Stone",
          "C-05 Purple Rose Stone",
          "C-06 Peach Rose Stone",
          "C-07 Pastel Rose Stone",
          "C-08 Classic Rose Stone",
        ],
      ],
    ],
    v: [
      [44285272293435, 80, "C-01 Pink Rose Stone", null, null, 1, "Stone_bed_Flowers_1.jpg"],
      [44285272326203, 80, "C-02 Mixed Rose Stone", null, null, 1, "Stone_bed_Flowers_2.jpg"],
      [44285272358971, 80, "C-03 Blush Rose Stone", null, null, 1, "Stone_bed_Flowers_3.jpg"],
      [44285272391739, 80, "C-04 Red Rose Stone", null, null, 1, "Stone_bed_Flowers_4.jpg"],
      [44285272424507, 80, "C-05 Purple Rose Stone", null, null, 1, "Stone_bed_Flowers_5.jpg"],
      [44285272457275, 80, "C-06 Peach Rose Stone", null, null, 0, "Stone_bed_Flowers_6.jpg"],
      [44285272490043, 80, "C-07 Pastel Rose Stone", null, null, 1, "Stone_bed_Flowers_7.jpg"],
      [44285272522811, 80, "C-08 Classic Rose Stone", null, null, 1, "Stone_bed_Flowers_8.jpg"],
    ],
  },
  "rectangle-travertine-vases": {
    o: [["Color", ["S-30 Classic Red", "S-01 White", "S-06 Orange", "S-50 Blush Pink"]]],
    v: [
      [44284736536635, 330, "S-30 Classic Red", null, null, 1, "RedRectangle2.jpg"],
      [44284736569403, 330, "S-01 White", null, null, 1, "WhiteRectangle2.jpg"],
      [44284736602171, 330, "S-06 Orange", null, null, 1, "OrangeRectangle.jpg"],
      [null, 330, "S-50 Blush Pink", null, null, 1, "img/variants/rectangle-travertine-vases-blush.jpg"],
    ],
  },
  "square-travertine-vases": {
    o: [["Color", ["S-30 Classic Red", "S-01 White", "S-06 Orange", "S-50 Blush Pink"]]],
    v: [
      [44284721791035, 232, "S-30 Classic Red", null, null, 1, "RedSquare2.jpg"],
      [44284721823803, 232, "S-01 White", null, null, 1, "WhiteSquare2.jpg"],
      [44284721856571, 232, "S-06 Orange", null, null, 0, "OrangeSquare.jpg"],
      [null, 232, "S-50 Blush Pink", null, null, 1, "img/variants/square-travertine-vases-blush.jpg"],
    ],
  },
  "round-travertine-vases": {
    o: [["Color", ["S-30 Classic Red", "S-01 White", "S-06 Orange", "S-50 Blush Pink"]]],
    v: [
      [44284719693883, 340, "S-30 Classic Red", null, null, 1, "RedRound.jpg"],
      [44284719726651, 340, "S-01 White", null, null, 1, "WhiteRound.jpg"],
      [44284719759419, 340, "S-06 Orange", null, null, 1, "OrangeRound.jpg"],
      [null, 340, "S-50 Blush Pink", null, null, 1, "img/variants/round-travertine-vases-blush.jpg"],
    ],
  },
  "19-roses-round-box": {
    o: [["Color", ["S-30 Classic Red", "S-33 Lavender"]]],
    v: [
      [44108317261883, 129, "S-30 Classic Red", null, null, 1, "19_Red_rose_Round_Box_III.jpg"],
      [44108332335163, 129, "S-33 Lavender", null, null, 1, "19_Purple_Round_Box_III.jpg"],
    ],
  },
  "7-roses-round-box": {
    o: [["Color", ["S-30 Classic Red", "S-22 Hot Pink"]]],
    v: [
      [44108290424891, 65, "S-30 Classic Red", null, null, 1, "7RedroseRoundBoxIII.jpg"],
      [44172980846651, 65, "S-22 Hot Pink", null, null, 1, "7_Red_rose_Round_Box_II.jpg"],
    ],
  },
  "50-roses-heart-box": {
    o: [
      ["Color", ["S-30 Classic Red", "S-25 Sweet Pink", "S-22 Hot Pink"]],
      ["Box Color", ["White Box", "Black Box"]],
    ],
    v: [
      [44108274663483, 250, "S-30 Classic Red", "White Box", null, 0, "50RedHeartRose.jpg"],
      [44108274696251, 250, "S-30 Classic Red", "Black Box", null, 1, "50RedHeartRose.jpg"],
      [44108274729019, 250, "S-25 Sweet Pink", "White Box", null, 0, "50SoftPinkHeartRoseII.jpg"],
      [44108274761787, 250, "S-25 Sweet Pink", "Black Box", null, 1, "50SoftPinkHeartRoseII.jpg"],
      [44108274794555, 250, "S-22 Hot Pink", "White Box", null, 0, "50PinkHeartRoseIII.jpg"],
      [44108274827323, 250, "S-22 Hot Pink", "Black Box", null, 1, "50PinkHeartRoseIII.jpg"],
    ],
  },
  "27-roses-heart-box": {
    o: [
      ["Color", ["S-30 Classic Red", "S-25 Sweet Pink", "S-22 Hot Pink"]],
      ["Box Color", ["White Box", "Black Box"]],
    ],
    v: [
      [44108260278331, 150, "S-30 Classic Red", "White Box", null, 0, "27RedHeartRoseIII.jpg"],
      [44108260311099, 150, "S-30 Classic Red", "Black Box", null, 1, "27RedHeartRoseIII.jpg"],
      [44108260343867, 150, "S-25 Sweet Pink", "White Box", null, 0, "27SoftPinkHeartRose.jpg"],
      [44108260376635, 150, "S-25 Sweet Pink", "Black Box", null, 1, "27SoftPinkHeartRose.jpg"],
      [44108270764091, 150, "S-22 Hot Pink", "White Box", null, 0, "27PinkHeartRose.jpg"],
      [44108270796859, 150, "S-22 Hot Pink", "Black Box", null, 1, "27PinkHeartRose.jpg"],
    ],
  },
  "16-roses-heart-box": {
    o: [
      ["Color", ["S-30 Classic Red", "S-25 Sweet Pink"]],
      ["Box Color", ["White Box", "Black Box"]],
    ],
    v: [
      [44108225380411, 100, "S-30 Classic Red", "White Box", null, 0, "16_Red_Heart_Rose.jpg"],
      [44108225413179, 100, "S-30 Classic Red", "Black Box", null, 1, "16_Red_Heart_Rose.jpg"],
      [44108225445947, 100, "S-25 Sweet Pink", "White Box", null, 0, "16SoftPinkHeartRoseII.jpg"],
      [44108225478715, 100, "S-25 Sweet Pink", "Black Box", null, 0, "16SoftPinkHeartRoseII.jpg"],
    ],
  },
  "7-roses-heart-box": {
    o: [
      ["Color", ["S-30 Classic Red", "S-25 Sweet Pink", "S-22 Hot Pink"]],
      ["Box Color", ["White Box", "Black Box"]],
    ],
    v: [
      [44108177997883, 74, "S-30 Classic Red", "White Box", null, 0, "7RedHeartRose.jpg"],
      [44108178030651, 74, "S-30 Classic Red", "Black Box", null, 1, "7RedHeartRose.jpg"],
      [44108222562363, 74, "S-25 Sweet Pink", "White Box", null, 0, "7LightPinkHeartRoseII.jpg"],
      [44108222595131, 74, "S-25 Sweet Pink", "Black Box", null, 1, "7LightPinkHeartRoseII.jpg"],
      [44108222627899, 74, "S-22 Hot Pink", "White Box", null, 0, "7PinkHeartRose.jpg"],
      [44108222660667, 74, "S-22 Hot Pink", "Black Box", null, 1, "7PinkHeartRose.jpg"],
    ],
  },
  "25-roses-square-box": {
    o: [
      ["Color", ["S-01 White", "S-13 Bright Yellow", "S-25 Sweet Pink", "S-30 Classic Red"]],
      ["Box Color", ["White Box", "Black Box"]],
    ],
    v: [
      [44092670902331, 170, "S-01 White", "White Box", null, 0, "25_White_Rose_II.jpg"],
      [44092670935099, 170, "S-01 White", "Black Box", null, 0, "25_White_Rose_II.jpg"],
      [44092671033403, 170, "S-13 Bright Yellow", "White Box", null, 1, "25_Yellow_Rose_II.jpg"],
      [44092671066171, 170, "S-13 Bright Yellow", "Black Box", null, 0, "25_Yellow_Rose_II.jpg"],
      [44092671098939, 170, "S-25 Sweet Pink", "White Box", null, 1, "25_Light_Pink_Rose_II.jpg"],
      [44092671131707, 170, "S-25 Sweet Pink", "Black Box", null, 0, "25_Light_Pink_Rose_II.jpg"],
      [44172987629627, 170, "S-30 Classic Red", "White Box", null, 0, "25_Red_Rose_III.jpg"],
      [44172987662395, 170, "S-30 Classic Red", "Black Box", null, 1, "25_Red_Rose_III.jpg"],
    ],
  },
  "12-roses-square-box": {
    o: [
      ["Color", ["S-02 Cream", "S-11 Orange Yellow", "S-22 Hot Pink", "S-33 Lavender"]],
      ["Box Color", ["White Box", "Black Box"]],
    ],
    v: [
      [44092635217979, 105, "S-02 Cream", "White Box", null, 1, "12_Cream_Rose.jpg"],
      [44092635250747, 105, "S-02 Cream", "Black Box", null, 0, "12_Cream_Rose.jpg"],
      [44092646195259, 105, "S-11 Orange Yellow", "White Box", null, 1, "12_Orange_Rose.jpg"],
      [44092646228027, 105, "S-11 Orange Yellow", "Black Box", null, 0, "12_Orange_Rose.jpg"],
      [44092646260795, 105, "S-22 Hot Pink", "White Box", null, 0, "12_Pink_Rose.jpg"],
      [44092646293563, 105, "S-22 Hot Pink", "Black Box", null, 1, "12_Pink_Rose.jpg"],
      [44092646326331, 105, "S-33 Lavender", "White Box", null, 1, "12_Purple_Rose.jpg"],
      [44092646359099, 105, "S-33 Lavender", "Black Box", null, 0, "12_Purple_Rose.jpg"],
    ],
  },
  "square-signature-box": {
    o: [
      ["Color", ["S-02 Cream", "S-12 Peach", "S-13 Bright Yellow", "S-22 Hot Pink", "S-30 Classic Red"]],
      ["Box Color", ["White Box", "Black Box"]],
    ],
    v: [
      [44092630990907, 93, "S-02 Cream", "White Box", null, 0, "9_Cream_Rose.jpg"],
      [44092631023675, 93, "S-02 Cream", "Black Box", null, 1, "9_Cream_Rose.jpg"],
      [44092631121979, 93, "S-12 Peach", "White Box", null, 1, "9_Peach_Rose.jpg"],
      [44092631154747, 93, "S-12 Peach", "Black Box", null, 0, "9_Peach_Rose.jpg"],
      [44092631187515, 93, "S-13 Bright Yellow", "White Box", null, 1, "9_Yellow_Rose.jpg"],
      [44092631220283, 93, "S-13 Bright Yellow", "Black Box", null, 0, "9_Yellow_Rose.jpg"],
      [44173002375227, 93, "S-22 Hot Pink", "White Box", null, 0, "9_Brght_Red_Rose.jpg"],
      [44173002407995, 93, "S-22 Hot Pink", "Black Box", null, 1, "9_Brght_Red_Rose.jpg"],
      [44092631318587, 93, "S-30 Classic Red", "White Box", null, 0, "9_Dark_Red_Rose.jpg"],
      [44092631351355, 93, "S-30 Classic Red", "Black Box", null, 1, "9_Dark_Red_Rose.jpg"],
    ],
  },
};
