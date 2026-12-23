//go:build !linux

package main

import "io"

func invoke(project, string, io.Reader, io.Writer) error { return invalid }
func work(string, string) error                          { return invalid }
