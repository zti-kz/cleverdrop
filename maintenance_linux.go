package main

import (
	"os"
	"syscall"
)

func holdProject() (*os.File, error) {
	f, err := os.OpenFile("/run/cleverdrop-projects.lock", os.O_CREATE|os.O_RDWR, 0600)
	if err != nil {
		return nil, err
	}
	if err = syscall.Flock(int(f.Fd()), syscall.LOCK_SH|syscall.LOCK_NB); err != nil {
		f.Close()
		return nil, err
	}
	return f, nil
}
