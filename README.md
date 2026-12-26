# Could a whole genome be rebuilt from where its pieces lie?

An animated 3D slide show in two parts. The first part shows how ancient DNA breaks down and how it is recovered today, with a woolly mammoth as the example. The second part is a thought experiment: what if we knew the exact place of every piece?

### [▶ Open the slide show](https://mrconter1.github.io/ancient-dna/mammoth-dna-3d.html)

It runs in the browser on a computer or a phone. Move with the arrow keys or the buttons, drag to look around, and press F for full screen. The address ends with the slide number, so you can link straight to one, for example [the start of the thought experiment](https://mrconter1.github.io/ancient-dna/mammoth-dna-3d.html#21).

![A mammoth skeleton passes through a scanner frame, and coloured dots mark the DNA found in the bones and the soil](docs/scanner.jpg)

## The idea

Today, a little bone or tooth is ground to powder. The short DNA pieces float free, are read, and are fitted against the genome of a living relative. It works, but grinding throws away one kind of information, which is **where every piece lay**.

The core of the idea is this: **if piece A and piece B lie fairly close to each other again and again, in billions of cells, they were probably joined.** The letters are used in the same way as today. So are the overlaps between fragments that broke at different places. What is new is the spatial data, which means the position and orientation of each fragment. It does not necessarily need higher coverage.

| What you have | Today | In this idea |
|---|---|---|
| The letters of each fragment, about 55 on average in one real mammoth | Yes | Yes |
| Overlapping fragments that cover the genome many times (coverage) | Yes, in well preserved samples | Yes, not necessarily more |
| The position of each fragment in 3D | No | Yes |
| The orientation of each fragment in 3D | No | Yes |

![Today and the idea side by side. Both have overlapping fragments, and only the idea also has the position and direction of each fragment](docs/compare.jpg)

So imagine a magical scanner. Nothing like it exists. The premises are:

1. It scans every cell in the skeleton, and the soil around it.
2. It knows the exact position, direction and twist of every piece of DNA.
3. It reads every letter of every piece.
4. The computer that works on the result has no limits.

Could the full genome then be put together, including the long repeated stretches that today's methods cannot place? In theory, probably yes, as long as enough DNA survived and stayed roughly where it was.

## How it would work

| The scan zooms in to every single piece | Five groups that may be the same part of the genome |
|---|---|
| ![Short coloured pieces of DNA lying in a tangle on a bone, with one piece pointed out](docs/pieces.jpg) | ![Five groups of DNA pieces with a similar looping shape, each inside its own ring and each broken and bent differently](docs/five-cells.jpg) |
| **Very many cells hold the same stretch** | **Laid on top of each other, the signal appears** |
| ![A dark space filled with thousands of small coloured copies](docs/many-cells.jpg) | ![A blurred coloured band with one clear DNA thread through its middle](docs/signal.jpg) |

- **Neighbours stay near each other.** When a DNA thread breaks, the two ends start out side by side. If the whole tangle bends, twists or shears, they move together.
- **Drift averages out.** Each piece also drifts a little by itself, and some pieces are gone, so one cell alone is not enough. But the drift goes in different directions in different cells. Over very many cells it cancels out, and the real neighbours stand out.
- **Overlaps join the pieces.** The DNA broke in different places in every cell, so the pieces overlap.
- **Positions settle the repeats.** A piece from a repeated stretch fits in several places. Its position shows which one is right, and which parent's copy it belongs to.
- **Damage is outvoted.** A changed letter in one cell is corrected by the others.

The last picture comes from a small simulation that runs in the slide show, with 3,000 simulated cells (1,200 on a phone). It uses an example shape and assumes that the cells can be lined up. It shows the averaging principle. It is not evidence that real bones behave this way.

## When it fails

- A part of the genome is gone from every single cell.
- The pieces are fully mixed in nearly every cell, for example because they floated around in water.

## How far back could it work?

These are rough estimates made for this project. They have not been reviewed by anyone in the field.

**Without positions**, a piece must be long enough to recognise, here 30 letters:

```
oldest age ≈ half-life × log2( 2 × cells × share not destroyed / 22 )
```

The 22 is the average number of surviving copies needed to leave no gaps in about 3 billion letters, ln(3 × 10⁹). With about 40 billion bone cells and 1 to 100 percent of the DNA escaping microbes, that gives 25 to 32 half-lives. The half-lives below start from [Allentoft et al. 2012](https://doi.org/10.1098/rspb.2012.1745) and are halved, because that study found that DNA from the cell nucleus breaks down at least twice as fast as the mitochondrial DNA it measured.

| Temperature | Half-life, 30 letters | Rough limit |
|---|---|---|
| 25 °C | 250 years | 6,000 to 8,000 years |
| 13 °C | 2,100 years | 50,000 to 70,000 years |
| −5 °C | 79,000 years | 2 to 2.5 million years |

**With exact positions**, breaks matter much less, because it is visible which ends belonged together. In the best case the limit is then set by single letters and not by 30 letters in a row, so it moves about 30 times further back. At 25 °C that would be roughly 200,000 years. This assumes that the pieces hardly moved, which nobody has measured in a warm place.

**Drift** makes it harder quickly. A rough rule is that the number of cells needed grows with the fourth power of the drift:

```
copies needed ≈ 22 × ( drift / original distance )⁴
```

## What is known, and what is a guess

- **Supported by research:** DNA breaks into short pieces, and cold slows this down. In a 52,000-year-old mammoth skin, the broken DNA still lay in its chromosome layout ([Sandoval-Velasco et al. 2024](https://doi.org/10.1016/j.cell.2024.06.002)). DNA sticks to the kind of mineral found in bone and teeth ([Grunenwald et al. 2014](https://doi.org/10.1016/j.apsusc.2013.12.063)). Ancient DNA still shows traces of the protein spools it was wound around ([Pedersen et al.](https://doi.org/10.1101/gr.163592.113)).
- **Measured in a real mammoth:** the average length of 55 letters ([Palkopoulou et al. 2015](https://doi.org/10.1016/j.cub.2015.04.007)).
- **Reasoning, not measurement:** that cut ends stay close together in a tooth, how the tangle sags, when the protein spools break down, and all the limits above.
- **Made up or simplified:** the letters shown, the example date of 40,000 years and the sizes of many things. The show also leaves out that most of the DNA disappears, and that some of what remains clings to the mineral.

| | |
|---|---|
| ![A woolly mammoth walks on the steppe beside a view into its tooth](docs/mammoth.jpg) | ![The mammoth's skeleton in the frozen ground beside a close-up of broken DNA with damaged letters in red](docs/decay.jpg) |

## Files

- `mammoth-dna-3d.html` is the full slide show in one file. Download it and it works offline.
- `mammoth-dna.html` is an earlier and shorter 2D version of the first part.
- `3d/src` holds the code. To rebuild, run `npm install` and `npm run build` in `3d`.

## Credits

The idea is by Rasmus Lindahl. The slide show was built with Claude Code and [three.js](https://threejs.org).

The [mammoth skeleton](https://3d.si.edu/object/3d/mammuthus-primigenius-blumbach:341c96cd-f967-4540-8ed1-d3fc56d31f12) and the [Asian elephant molar](https://3d.si.edu/object/3d/elephas-maximus:ebcd7a7d-4f5b-4daa-807b-e384c56ea286), which stands in for a mammoth tooth, are scans from the Smithsonian Institution, released as CC0. The living mammoth is modelled in code.

The code is under the [MIT licence](LICENSE).
