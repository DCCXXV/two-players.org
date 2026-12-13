package games

import (
	"math"
	"math/rand/v2"
)

const (
	hackenbushMinEdges   = 22
	hackenbushMaxEdges   = 28
	hackenbushMinPerSide = 9
	hackenbushAttempts   = 4000
	hackenbushWidth      = 10.0
	hackenbushMargin     = 0.6
	hackenbushPlantGap   = 0.55
	hackenbushLevel      = 0.85
)

var hackenbushSpread = [...]float64{0.5, 0.32, 0.2, 0.14, 0.1}

type HackenbushPicture struct {
	Nodes [][2]float64
	Edges [][3]int
}

type plantNode struct {
	x, y     float64
	parent   int
	color    int
	children []int
}

func newRandom() *rand.Rand {
	return rand.New(rand.NewPCG(rand.Uint64(), rand.Uint64()))
}

func blueEdgeValue(above float64) float64 {
	n := 1.0
	for above+n <= 1 {
		n++
	}
	return (above + n) / math.Pow(2, n-1)
}

func edgeValue(color int, above float64) float64 {
	if color == 0 {
		return blueEdgeValue(above)
	}
	return -blueEdgeValue(-above)
}

func plantValue(nodes []plantNode, node int) float64 {
	total := 0.0
	for _, child := range nodes[node].children {
		total += edgeValue(nodes[child].color, plantValue(nodes, child))
	}
	return total
}

func growPlant(r *rand.Rand, nodes *[]plantNode, parent, depth, budget int) int {
	if budget <= 0 || depth >= len(hackenbushSpread) {
		return 0
	}
	used := 0
	branches := 1
	roll := r.Float64()
	switch {
	case depth > 0 && roll < 0.22:
		branches = 0
	case roll > 0.72 && depth < 3:
		branches = 2
	}
	if depth == 0 {
		branches = max(branches, 1)
	}
	for b := range branches {
		if used >= budget {
			break
		}
		offset := 0.0
		if branches == 2 {
			offset = hackenbushSpread[depth] * float64(2*b-1)
		}
		p := (*nodes)[parent]
		*nodes = append(*nodes, plantNode{x: p.x + offset, y: p.y + hackenbushLevel, parent: parent})
		child := len(*nodes) - 1
		(*nodes)[parent].children = append((*nodes)[parent].children, child)
		used++
		used += growPlant(r, nodes, child, depth+1, budget-used)
	}
	return used
}

func randomShape(r *rand.Rand) ([][]plantNode, int) {
	target := hackenbushMinEdges + r.IntN(hackenbushMaxEdges-hackenbushMinEdges+1)
	plants := [][]plantNode{}
	total := 0
	for total < target {
		nodes := []plantNode{{parent: -1}}
		budget := min(3+r.IntN(5), target-total)
		total += growPlant(r, &nodes, 0, 0, budget)
		plants = append(plants, nodes)
	}
	return plants, total
}

func colorAndScore(r *rand.Rand, plants [][]plantNode) (float64, [2]int) {
	value := 0.0
	counts := [2]int{}
	for p := range plants {
		for i := 1; i < len(plants[p]); i++ {
			plants[p][i].color = r.IntN(2)
			counts[plants[p][i].color]++
		}
		value += plantValue(plants[p], 0)
	}
	return value, counts
}

func layoutPicture(plants [][]plantNode) HackenbushPicture {
	type extent struct{ left, right float64 }
	extents := make([]extent, len(plants))
	total := 0.0
	for p, nodes := range plants {
		e := extent{}
		for _, n := range nodes {
			e.left = math.Min(e.left, n.x)
			e.right = math.Max(e.right, n.x)
		}
		extents[p] = e
		total += e.right - e.left
	}
	total += hackenbushPlantGap * float64(len(plants)-1)
	available := hackenbushWidth - 2*hackenbushMargin
	scale := math.Min(1.6, available/math.Max(total, 0.001))
	cursor := (hackenbushWidth - total*scale) / 2

	picture := HackenbushPicture{}
	for p, nodes := range plants {
		base := len(picture.Nodes)
		shift := cursor - extents[p].left*scale
		for _, n := range nodes {
			picture.Nodes = append(picture.Nodes, [2]float64{round2(shift + n.x*scale), round2(n.y)})
		}
		for i := 1; i < len(nodes); i++ {
			picture.Edges = append(picture.Edges, [3]int{base + nodes[i].parent, base + i, nodes[i].color})
		}
		cursor += (extents[p].right-extents[p].left)*scale + hackenbushPlantGap*scale
	}
	return picture
}

func round2(value float64) float64 {
	return math.Round(value*100) / 100
}

func clonePlants(plants [][]plantNode) [][]plantNode {
	out := make([][]plantNode, len(plants))
	for p, nodes := range plants {
		out[p] = make([]plantNode, len(nodes))
		for i, n := range nodes {
			n.children = append([]int(nil), n.children...)
			out[p][i] = n
		}
	}
	return out
}

func generateHackenbush(r *rand.Rand) HackenbushPicture {
	var best [][]plantNode
	bestValue := math.Inf(1)
	for range hackenbushAttempts {
		plants, _ := randomShape(r)
		for range 20 {
			value, counts := colorAndScore(r, plants)
			if counts[0] < hackenbushMinPerSide || counts[1] < hackenbushMinPerSide {
				continue
			}
			if math.Abs(value) < bestValue {
				bestValue = math.Abs(value)
				best = clonePlants(plants)
			}
			if value == 0 {
				return layoutPicture(best)
			}
		}
	}
	return layoutPicture(best)
}

func hackenbushValue(picture HackenbushPicture) float64 {
	children := map[int][]int{}
	color := map[int]int{}
	for _, e := range picture.Edges {
		children[e[0]] = append(children[e[0]], e[1])
		color[e[1]] = e[2]
	}
	var value func(node int) float64
	value = func(node int) float64 {
		total := 0.0
		for _, child := range children[node] {
			total += edgeValue(color[child], value(child))
		}
		return total
	}
	total := 0.0
	for node, position := range picture.Nodes {
		if position[1] == 0 {
			total += value(node)
		}
	}
	return total
}
