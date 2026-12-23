//go:build !linux

package main

func worker(project, []byte) ([]byte, error) { return nil, invalid }
func work(string, string) error              { return invalid }
