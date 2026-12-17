package games

import (
	"slices"
)

const (
	sproutsSize         = 1000
	sproutsMargin       = 20
	sproutsMaxPoints    = 64
	sproutsLives        = 3
	sproutsDotClearance = 10
	sproutsDotGap       = 30
)

type sproutsPoint [2]int

type sproutsArc struct {
	A      int            `json:"a"`
	B      int            `json:"b"`
	Points []sproutsPoint `json:"points"`
	Side   int            `json:"side"`
}

type sproutsDrawing struct {
	Dots []sproutsPoint `json:"dots"`
	Arcs []sproutsArc   `json:"arcs"`
}

func sproutsCross(o, p, q sproutsPoint) int {
	return (p[0]-o[0])*(q[1]-o[1]) - (p[1]-o[1])*(q[0]-o[0])
}

func sproutsDot(o, p, q sproutsPoint) int {
	return (p[0]-o[0])*(q[0]-o[0]) + (p[1]-o[1])*(q[1]-o[1])
}

func inSproutsBox(p, q, r sproutsPoint) bool {
	return min(p[0], q[0]) <= r[0] && r[0] <= max(p[0], q[0]) &&
		min(p[1], q[1]) <= r[1] && r[1] <= max(p[1], q[1])
}

func segmentsTouch(p, q, r, s sproutsPoint) bool {
	if max(p[0], q[0]) < min(r[0], s[0]) || max(r[0], s[0]) < min(p[0], q[0]) ||
		max(p[1], q[1]) < min(r[1], s[1]) || max(r[1], s[1]) < min(p[1], q[1]) {
		return false
	}
	a, b := sign(sproutsCross(p, q, r)), sign(sproutsCross(p, q, s))
	c, d := sign(sproutsCross(r, s, p)), sign(sproutsCross(r, s, q))
	if a*b < 0 && c*d < 0 {
		return true
	}
	return (a == 0 && inSproutsBox(p, q, r)) || (b == 0 && inSproutsBox(p, q, s)) ||
		(c == 0 && inSproutsBox(r, s, p)) || (d == 0 && inSproutsBox(r, s, q))
}

func sameDirection(o, p, q sproutsPoint) bool {
	return sproutsCross(o, p, q) == 0 && sproutsDot(o, p, q) > 0
}

func nearSegment(point, p, q sproutsPoint, distance int) bool {
	length := sproutsDot(p, q, q)
	along := sproutsDot(p, q, point)
	limit := distance * distance
	if along <= 0 {
		return sproutsDot(point, p, p) < limit
	}
	if along >= length {
		return sproutsDot(point, q, q) < limit
	}
	area := sproutsCross(p, q, point)
	return area*area < limit*length
}

func (d *sproutsDrawing) lives(dot int) int {
	left := sproutsLives
	for _, arc := range d.Arcs {
		if arc.A == dot {
			left--
		}
		if arc.B == dot {
			left--
		}
	}
	return left
}

func (d *sproutsDrawing) canJoin(from, to int) bool {
	if from == to {
		return d.lives(from) >= 2
	}
	return d.lives(from) >= 1 && d.lives(to) >= 1
}

func (d *sproutsDrawing) isClear(path []sproutsPoint, from, to int) bool {
	last := len(path) - 2
	for i := 0; i <= last; i++ {
		p, q := path[i], path[i+1]
		if p == q {
			return false
		}
		for j := i + 1; j <= last; j++ {
			switch {
			case j == i+1:
				if sameDirection(q, p, path[j+1]) {
					return false
				}
			case i == 0 && j == last && p == path[j+1]:
				if sameDirection(p, q, path[j]) {
					return false
				}
			case segmentsTouch(p, q, path[j], path[j+1]):
				return false
			}
		}
		for index, dot := range d.Dots {
			if index != from && index != to && nearSegment(dot, p, q, sproutsDotClearance) {
				return false
			}
		}
		for _, arc := range d.Arcs {
			for k := 0; k+1 < len(arc.Points); k++ {
				r, s := arc.Points[k], arc.Points[k+1]
				end, away, shared := p, q, i == 0 && (p == r || p == s)
				if !shared && i == last && (q == r || q == s) {
					end, away, shared = q, p, true
				}
				if !shared {
					if segmentsTouch(p, q, r, s) {
						return false
					}
					continue
				}
				other := r
				if end == r {
					other = s
				}
				if sameDirection(end, away, other) {
					return false
				}
			}
		}
	}
	return true
}

func compareAngle(o, p, q sproutsPoint) int {
	half := func(r sproutsPoint) int {
		if r[1] > o[1] || (r[1] == o[1] && r[0] > o[0]) {
			return 0
		}
		return 1
	}
	if difference := half(p) - half(q); difference != 0 {
		return difference
	}
	return -sign(sproutsCross(o, p, q))
}

type sproutsCycle struct {
	component int
	area      int
	points    []sproutsPoint
	dots      map[int]bool
}

func (c *sproutsCycle) contains(point sproutsPoint) bool {
	inside := false
	for i, p := range c.points {
		q := c.points[(i+1)%len(c.points)]
		if (p[1] > point[1]) == (q[1] > point[1]) {
			continue
		}
		side := sproutsCross(p, q, point)
		if (q[1] > p[1] && side > 0) || (q[1] < p[1] && side < 0) {
			inside = !inside
		}
	}
	return inside
}

func (d *sproutsDrawing) regions() []map[int]bool {
	component := make([]int, len(d.Dots))
	for i := range component {
		component[i] = i
	}
	find := func(i int) int {
		for component[i] != i {
			i = component[i]
		}
		return i
	}
	for _, arc := range d.Arcs {
		component[find(arc.A)] = find(arc.B)
	}

	tail := func(half int) int {
		if half%2 == 0 {
			return d.Arcs[half/2].A
		}
		return d.Arcs[half/2].B
	}
	next := func(half int) sproutsPoint {
		points := d.Arcs[half/2].Points
		if half%2 == 0 {
			return points[1]
		}
		return points[len(points)-2]
	}
	around := make([][]int, len(d.Dots))
	for half := range len(d.Arcs) * 2 {
		around[tail(half)] = append(around[tail(half)], half)
	}
	for dot, ring := range around {
		slices.SortStableFunc(ring, func(g, h int) int {
			return compareAngle(d.Dots[dot], next(g), next(h))
		})
	}

	cycles := []*sproutsCycle{}
	visited := make([]bool, len(d.Arcs)*2)
	for start := range visited {
		if visited[start] {
			continue
		}
		cycle := &sproutsCycle{component: find(tail(start)), dots: map[int]bool{}}
		for half := start; !visited[half]; {
			visited[half] = true
			cycle.dots[tail(half)] = true
			points := slices.Clone(d.Arcs[half/2].Points)
			if half%2 == 1 {
				slices.Reverse(points)
			}
			cycle.points = append(cycle.points, points[:len(points)-1]...)
			twin := half ^ 1
			ring := around[tail(twin)]
			half = ring[(slices.Index(ring, twin)+len(ring)-1)%len(ring)]
		}
		for i, p := range cycle.points {
			q := cycle.points[(i+1)%len(cycle.points)]
			cycle.area += p[0]*q[1] - p[1]*q[0]
		}
		cycles = append(cycles, cycle)
	}

	outer := map[int]*sproutsCycle{}
	for _, cycle := range cycles {
		if current, ok := outer[cycle.component]; !ok || cycle.area < current.area {
			outer[cycle.component] = cycle
		}
	}

	unbounded := map[int]bool{}
	result := []map[int]bool{unbounded}
	for _, cycle := range cycles {
		if outer[cycle.component] != cycle {
			result = append(result, cycle.dots)
		}
	}
	enclosing := func(id int, point sproutsPoint) map[int]bool {
		var smallest *sproutsCycle
		for _, cycle := range cycles {
			if outer[cycle.component] == cycle || cycle.component == id || !cycle.contains(point) {
				continue
			}
			if smallest == nil || cycle.area < smallest.area {
				smallest = cycle
			}
		}
		if smallest == nil {
			return unbounded
		}
		return smallest.dots
	}

	type merge struct {
		region  map[int]bool
		members map[int]bool
	}
	merges := []merge{}
	for id, cycle := range outer {
		merges = append(merges, merge{enclosing(id, cycle.points[0]), cycle.dots})
	}
	for dot, ring := range around {
		if len(ring) == 0 {
			merges = append(merges, merge{enclosing(find(dot), d.Dots[dot]), map[int]bool{dot: true}})
		}
	}
	for _, m := range merges {
		for dot := range m.members {
			m.region[dot] = true
		}
	}
	return result
}

func (d *sproutsDrawing) hasMove() bool {
	for dot := range d.Dots {
		if d.lives(dot) >= 2 {
			return true
		}
	}
	for _, region := range d.regions() {
		open := 0
		for dot := range region {
			if d.lives(dot) == 1 {
				open++
			}
		}
		if open >= 2 {
			return true
		}
	}
	return false
}
