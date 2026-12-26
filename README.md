# Ancient DNA

`mammoth-dna.html`: an animated slide show in nine steps, from a frozen mammoth to its genome. One file, no build, works offline on a phone or a computer. Move with the buttons, the arrow keys or a swipe.

The DNA sequence is invented. Piece lengths (28 to 130 letters for the mammoth) and the damage at the ends of the pieces are approximate, modelled on typical ancient DNA. The mix of mammoth and bacteria is illustrative. Tagging and copying the DNA are left out on purpose.

## 3D version

`mammoth-dna-3d.html`: the same story in 3D, starting with the living mammoth. The first part is a split view: the mammoth walks, dies, is buried and becomes a skeleton, while a close-up of its tooth shows what happens to the cells, the DNA and the bacteria. After that come the steps from the find to the genome. One file, works offline. Drag to look around; move with the buttons or the arrow keys, and press F for full screen.

The genome size (3.38 billion letters) is that of the Asian elephant, and both species have 28 chromosome pairs; how they are placed in the nucleus is only sketched. That the cut ends stay close together, and that the tangle deforms smoothly as it sags, twists and shears, is reasoning and not a measurement in teeth. When the protein spools break down is not known; ancient DNA still shows traces of their protection (Pedersen 2014). That each coil opens by itself while the big tangle stays tangled is reasoning from how stiff short DNA is. The order of the letters is made up. The date of about 40,000 years ago is an example. The times after death and the piece lengths right after the enzymes are approximate; the final average of 55 letters was measured in the Oimyakon mammoth (Palkopoulou 2015).

To rebuild it: `cd 3d`, `npm install`, `npm run build`. The code is in `3d/src`, and it uses the same simulated DNA as the 2D version.

The skeleton is a scan of a real woolly mammoth, and the tooth is a scan of an Asian elephant molar, used as a stand-in for a mammoth tooth. Both come from the Smithsonian Institution's National Museum of Natural History (3d.si.edu), listed as CC0 for the mammoth; check the tooth's terms on its page before publishing the file. The living mammoth is modelled in code around the skeleton's proportions. The inside of the tooth is partly inferred and not to scale. The DNA helices have true proportions, but in the tube they are drawn enormously enlarged.
