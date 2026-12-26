//go:build !linux

package main

import (
	"errors"
	"os"
)

func holdProject() (*os.File, error) { return nil, errors.New("requires Linux") }
