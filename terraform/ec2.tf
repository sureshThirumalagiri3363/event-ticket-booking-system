resource "aws_instance" "app_server" {
  ami                         = "ami-0e3c0368ae603fc18"
  instance_type               = "t3.micro"
  subnet_id                   = aws_subnet.public.id
  vpc_security_group_ids      = [aws_security_group.web_sg.id]
  key_name                    = "event-booking-key"
  associate_public_ip_address = true

  root_block_device {
    volume_size = 20
    volume_type = "gp3"
  }

  user_data = <<-EOF
    #!/bin/bash
    fallocate -l 2G /swapfile
    chmod 600 /swapfile
    mkswap /swapfile
    swapon /swapfile
    apt-get update -y
    apt-get install -y docker.io docker-compose-v2 git
    usermod -aG docker ubuntu
  EOF

  tags = {
    Name = "event-booking-tf-server"
  }
}
