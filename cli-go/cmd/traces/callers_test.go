package traces

import "testing"

func TestCallersQuery(t *testing.T) {
	tests := []struct {
		name, host, service, want string
	}{
		{"host", "api.example.com", "", `topk(5, sum by (service) (rate(cube_apm_latency_count{group_name="HTTP api.example.com",span_kind="client"}[2m])))`},
		{"prefixed host", "HTTP api.example.com", "", `topk(5, sum by (service) (rate(cube_apm_latency_count{group_name="HTTP api.example.com",span_kind="client"}[2m])))`},
		{"service on any host", "", "checkout", `topk(5, sum by (service) (rate(cube_apm_latency_count{span_kind="client",span_name=~".*checkout.*"}[2m])))`},
		{"host and service", "api.example.com", "checkout", `topk(5, sum by (service) (rate(cube_apm_latency_count{group_name="HTTP api.example.com",span_kind="client",span_name=~".*checkout.*"}[2m])))`},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := callersQuery(tt.host, tt.service, "2m", 5); got != tt.want {
				t.Errorf("callersQuery() = %s, want %s", got, tt.want)
			}
		})
	}
}
