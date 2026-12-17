package games

import (
	"math"
	"slices"
)

const (
	relaxIterations    = 40
	relaxSpacing       = 44.0
	relaxMaxStep       = 6.0
	relaxSmoothing     = 0.25
	relaxAlongRatio    = 0.35
	relaxJunctionRatio = 0.5
)

type relaxSegment struct {
	u, v, arc int
}

type floatPoint [2]float64

type sproutsRelaxer struct {
	drawing   sproutsDrawing
	vertices  []sproutsPoint
	arcOf     []int
	neighbors [][]int
	segments  []relaxSegment
	chains    [][]int
	along     []float64
	totals    []float64
}

func toFloat(p sproutsPoint) floatPoint {
	return floatPoint{float64(p[0]), float64(p[1])}
}

func floatDistance(p, q floatPoint) float64 {
	dx, dy := p[0]-q[0], p[1]-q[1]
	return math.Sqrt(float64(dx*dx) + float64(dy*dy))
}

func closestOnSegment(point, from, to sproutsPoint) floatPoint {
	p, a, b := toFloat(point), toFloat(from), toFloat(to)
	dx, dy := b[0]-a[0], b[1]-a[1]
	t := (float64((p[0]-a[0])*dx) + float64((p[1]-a[1])*dy)) / (float64(dx*dx) + float64(dy*dy))
	t = math.Max(0, math.Min(1, t))
	return floatPoint{a[0] + float64(t*dx), a[1] + float64(t*dy)}
}

func inTriangle(a, b, c, p sproutsPoint) bool {
	x, y, z := sproutsCross(a, b, p), sproutsCross(b, c, p), sproutsCross(c, a, p)
	if x == 0 && y == 0 && z == 0 {
		return false
	}
	return (x >= 0 && y >= 0 && z >= 0) || (x <= 0 && y <= 0 && z <= 0)
}

func inWedge(apex, p, q, r sproutsPoint) bool {
	turn := sproutsCross(apex, p, q)
	if turn == 0 {
		return sameDirection(apex, p, r) || sameDirection(apex, q, r)
	}
	first, second := sproutsCross(apex, p, r), sproutsCross(apex, r, q)
	if turn > 0 {
		return first >= 0 && second >= 0
	}
	return first <= 0 && second <= 0
}

func sameOrder(before, after sproutsPoint, around []sproutsPoint) bool {
	order := func(center sproutsPoint) []int {
		sorted := make([]int, len(around))
		for i := range sorted {
			sorted[i] = i
		}
		slices.SortStableFunc(sorted, func(i, j int) int {
			return compareAngle(center, around[i], around[j])
		})
		start := slices.Index(sorted, 0)
		return append(slices.Clone(sorted[start:]), sorted[:start]...)
	}
	return slices.Equal(order(before), order(after))
}

func relaxSprouts(drawing sproutsDrawing) sproutsDrawing {
	r := newSproutsRelaxer(drawing)
	for range relaxIterations {
		r.measure()
		moved := false
		for vertex := range r.vertices {
			if r.step(vertex) {
				moved = true
			}
		}
		if !moved {
			break
		}
	}
	return r.result()
}

func newSproutsRelaxer(drawing sproutsDrawing) *sproutsRelaxer {
	r := &sproutsRelaxer{
		drawing:   drawing,
		vertices:  slices.Clone(drawing.Dots),
		neighbors: make([][]int, len(drawing.Dots)),
		totals:    make([]float64, len(drawing.Arcs)),
	}
	for range drawing.Dots {
		r.arcOf = append(r.arcOf, -1)
	}
	for index, arc := range drawing.Arcs {
		chain := []int{arc.A}
		for _, point := range arc.Points[1 : len(arc.Points)-1] {
			chain = append(chain, len(r.vertices))
			r.vertices = append(r.vertices, point)
			r.arcOf = append(r.arcOf, index)
			r.neighbors = append(r.neighbors, nil)
		}
		chain = append(chain, arc.B)
		for i := 0; i+1 < len(chain); i++ {
			u, v := chain[i], chain[i+1]
			r.segments = append(r.segments, relaxSegment{u, v, index})
			r.neighbors[u] = append(r.neighbors[u], v)
			r.neighbors[v] = append(r.neighbors[v], u)
		}
		r.chains = append(r.chains, chain)
	}
	r.along = make([]float64, len(r.vertices))
	return r
}

func (r *sproutsRelaxer) result() sproutsDrawing {
	result := sproutsDrawing{
		Dots: slices.Clone(r.vertices[:len(r.drawing.Dots)]),
		Arcs: slices.Clone(r.drawing.Arcs),
	}
	for i, chain := range r.chains {
		points := make([]sproutsPoint, len(chain))
		for j, vertex := range chain {
			points[j] = r.vertices[vertex]
		}
		result.Arcs[i].Points = points
	}
	return result
}

func (r *sproutsRelaxer) distance(u, v int) float64 {
	return floatDistance(toFloat(r.vertices[u]), toFloat(r.vertices[v]))
}

func (r *sproutsRelaxer) isDot(vertex int) bool {
	return vertex < len(r.drawing.Dots)
}

func (r *sproutsRelaxer) measure() {
	for arc, chain := range r.chains {
		total := 0.0
		for i := 1; i < len(chain); i++ {
			total += r.distance(chain[i-1], chain[i])
			if !r.isDot(chain[i]) {
				r.along[chain[i]] = total
			}
		}
		r.totals[arc] = total
	}
}

func (r *sproutsRelaxer) positions(vertex, arc int) []float64 {
	if !r.isDot(vertex) {
		return []float64{r.along[vertex]}
	}
	ends := []float64{}
	if r.drawing.Arcs[arc].A == vertex {
		ends = append(ends, 0)
	}
	if r.drawing.Arcs[arc].B == vertex {
		ends = append(ends, r.totals[arc])
	}
	return ends
}

func (r *sproutsRelaxer) spacingTo(vertex int, segment relaxSegment) float64 {
	limit := relaxSpacing
	own := r.arcOf[vertex]
	if own == segment.arc || own == -1 {
		for _, p := range r.positions(vertex, segment.arc) {
			for _, end := range [2]int{segment.u, segment.v} {
				for _, q := range r.positions(end, segment.arc) {
					limit = math.Min(limit, relaxAlongRatio*math.Abs(p-q))
				}
			}
		}
	}
	if own != -1 {
		mine, theirs := r.drawing.Arcs[own], r.drawing.Arcs[segment.arc]
		for _, end := range [2]int{mine.A, mine.B} {
			shared := end == theirs.A || end == theirs.B
			if own == segment.arc {
				shared = mine.A == mine.B
			}
			if shared {
				limit = math.Min(limit, relaxJunctionRatio*r.distance(vertex, end))
			}
		}
	}
	return limit
}

func (r *sproutsRelaxer) force(vertex int) (float64, float64) {
	p := toFloat(r.vertices[vertex])
	fx, fy := 0.0, 0.0
	push := func(from floatPoint, limit float64) {
		d := floatDistance(p, from)
		if d == 0 || d >= limit {
			return
		}
		fx += float64(((p[0] - from[0]) / d) * ((limit - d) / 2))
		fy += float64(((p[1] - from[1]) / d) * ((limit - d) / 2))
	}
	for _, segment := range r.segments {
		if segment.u == vertex || segment.v == vertex {
			continue
		}
		a, b := r.vertices[segment.u], r.vertices[segment.v]
		if p[0] < float64(min(a[0], b[0]))-relaxSpacing || p[0] > float64(max(a[0], b[0]))+relaxSpacing ||
			p[1] < float64(min(a[1], b[1]))-relaxSpacing || p[1] > float64(max(a[1], b[1]))+relaxSpacing {
			continue
		}
		push(closestOnSegment(r.vertices[vertex], a, b), r.spacingTo(vertex, segment))
	}
	own := r.arcOf[vertex]
	for dot := range r.drawing.Dots {
		if dot == vertex || (own != -1 && (dot == r.drawing.Arcs[own].A || dot == r.drawing.Arcs[own].B)) {
			continue
		}
		push(toFloat(r.vertices[dot]), relaxSpacing)
	}
	push(floatPoint{0, p[1]}, relaxSpacing)
	push(floatPoint{sproutsSize, p[1]}, relaxSpacing)
	push(floatPoint{p[0], 0}, relaxSpacing)
	push(floatPoint{p[0], sproutsSize}, relaxSpacing)
	if (fx != 0 || fy != 0) && own != -1 {
		a, b := toFloat(r.vertices[r.neighbors[vertex][0]]), toFloat(r.vertices[r.neighbors[vertex][1]])
		fx += float64(((a[0]+b[0])/2 - p[0]) * relaxSmoothing)
		fy += float64(((a[1]+b[1])/2 - p[1]) * relaxSmoothing)
	}
	return fx, fy
}

func (r *sproutsRelaxer) step(vertex int) bool {
	fx, fy := r.force(vertex)
	size := math.Sqrt(float64(fx*fx) + float64(fy*fy))
	if size < 0.5 {
		return false
	}
	scale := math.Min(1, relaxMaxStep/size)
	shift := func(value int, force float64) int {
		moved := int(math.Floor(float64(value) + float64(force*scale) + 0.5))
		return max(sproutsMargin, min(sproutsSize-sproutsMargin, moved))
	}
	p := r.vertices[vertex]
	target := sproutsPoint{shift(p[0], fx), shift(p[1], fy)}
	if target == p || !r.isSafe(vertex, target) {
		return false
	}
	r.vertices[vertex] = target
	return true
}

func (r *sproutsRelaxer) isSafe(vertex int, target sproutsPoint) bool {
	p := r.vertices[vertex]
	around := make([]sproutsPoint, len(r.neighbors[vertex]))
	for i, n := range r.neighbors[vertex] {
		around[i] = r.vertices[n]
	}
	for i := range around {
		for j := i + 1; j < len(around); j++ {
			if sameDirection(target, around[i], around[j]) {
				return false
			}
		}
	}
	if len(around) > 2 && !sameOrder(p, target, around) {
		return false
	}
	for d := range r.drawing.Dots {
		if d == vertex {
			continue
		}
		dot := r.vertices[d]
		if len(around) == 0 && floatDistance(toFloat(target), toFloat(dot)) < sproutsDotClearance {
			return false
		}
		for i, n := range r.neighbors[vertex] {
			if n == d {
				continue
			}
			if inTriangle(p, target, around[i], dot) {
				return false
			}
			after := floatDistance(toFloat(dot), closestOnSegment(dot, target, around[i]))
			if after < sproutsDotClearance &&
				after < floatDistance(toFloat(dot), closestOnSegment(dot, p, around[i])) {
				return false
			}
		}
	}
	for _, segment := range r.segments {
		if segment.u == vertex || segment.v == vertex {
			continue
		}
		a, b := r.vertices[segment.u], r.vertices[segment.v]
		if segmentsTouch(p, target, a, b) {
			return false
		}
		for i, n := range r.neighbors[vertex] {
			switch {
			case segment.u == n:
				if inWedge(around[i], p, target, b) {
					return false
				}
			case segment.v == n:
				if inWedge(around[i], p, target, a) {
					return false
				}
			case segmentsTouch(target, around[i], a, b) || inTriangle(p, target, around[i], a):
				return false
			}
		}
	}
	return true
}
